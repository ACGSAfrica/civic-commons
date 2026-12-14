import { randomBytes, randomInt } from 'node:crypto';
import {
  BadGatewayException,
  HttpException,
  HttpStatus,
  Logger,
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  ForbiddenException,
  Get,
  HttpCode,
  NotFoundException,
  Param,
  Post,
} from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { Throttle } from '@nestjs/throttler';
import { and, asc, count, desc, eq, getTableColumns, isNotNull, isNull, sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { isAdmin, SignedIn } from './auth.js';
import { courseRead, redactBreakdown } from './entities.controller.js';
import { gradeOpenAnswers, type OpenResult } from './grade.js';
import * as s from './db/schema.js';
import type { User } from './db/schema.js';

type Question = {
  type?: 'multiple_choice' | 'open_ended';
  question: string;
  options?: string[];
  correct_index?: number;
  answer?: string;
  explanation?: string;
};

const QUESTIONS_PER_ATTEMPT = 5;
const RETAKE_COOLDOWN_MS = 10 * 60 * 1000;
const log = new Logger('Learning');
const verificationCode = () =>
  `ACC-${randomBytes(6).toString('hex').toUpperCase().match(/.{4}/g)!.join('-')}`;

@Controller()
export class LearningController {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}

  // The learner's own enrollments, newest activity first, each with its course's lesson count for progress bars.
  @Get('me/learning')
  myLearning(@SignedIn() user: User) {
    return this.db
      .select({ ...getTableColumns(s.enrollments), lesson_count: count(s.lessons.id) })
      .from(s.enrollments)
      .leftJoin(s.lessons, eq(s.lessons.course_id, s.enrollments.course_id))
      .where(eq(s.enrollments.created_by_id, user.id))
      .groupBy(s.enrollments.id)
      .orderBy(desc(s.enrollments.updated_date));
  }

  @Post('courses/:id/enroll')
  @HttpCode(200)
  async enroll(@SignedIn() user: User, @Param('id') courseId: string) {
    await this.course(courseId, user);
    await this.db
      .insert(s.enrollments)
      .values({ course_id: courseId, created_by_id: user.id })
      .onConflictDoNothing();
    return this.enrollment(courseId, user);
  }

  @Post('lessons/:id/complete')
  @HttpCode(200)
  async completeLesson(@SignedIn() user: User, @Param('id') lessonId: string) {
    const [lesson] = await this.db.select().from(s.lessons).where(eq(s.lessons.id, lessonId));
    if (!lesson) throw new NotFoundException();
    await this.course(lesson.course_id, user);
    const enrollment = await this.enrollment(lesson.course_id, user);
    if (!enrollment) throw new ForbiddenException('Enroll in this course first');

    const order = await this.lessonIds(lesson.course_id);
    const done = new Set(enrollment.completed_lesson_ids);
    const idx = order.indexOf(lessonId);
    if (idx > 0 && !done.has(order[idx - 1]) && !done.has(lessonId)) {
      throw new ForbiddenException('Complete the previous lesson first');
    }
    done.add(lessonId);
    const [updated] = await this.db
      .update(s.enrollments)
      .set({
        completed_lesson_ids: [...done],
        last_lesson_id: lessonId,
        status: order.every((id) => done.has(id)) ? 'completed' : 'active',
      })
      .where(eq(s.enrollments.id, enrollment.id))
      .returning();
    // ponytail: UTC days, so a learner far from UTC may see the streak roll over at an odd hour.
    await this.db
      .update(s.users)
      .set({
        streak: sql`case ${s.users.last_active_on}
          when current_date then ${s.users.streak}
          when current_date - 1 then ${s.users.streak} + 1
          else 1 end`,
        last_active_on: sql`current_date`,
      })
      .where(eq(s.users.id, user.id));
    return updated;
  }

  @Post('courses/:id/quiz/attempts')
  @Throttle({ default: { limit: 10, ttl: 60 * 60 * 1000 } })
  async startQuiz(@SignedIn() user: User, @Param('id') courseId: string) {
    const course = await this.course(courseId, user);
    const enrollment = await this.enrollment(courseId, user);
    const done = new Set(enrollment?.completed_lesson_ids);
    if (!enrollment || !(await this.lessonIds(courseId)).every((id) => done.has(id))) {
      throw new ForbiddenException('Finish all lessons to unlock the final quiz');
    }
    await this.assertCooledDown(courseId, user);
    const quiz = await this.quiz(courseId);
    const pool = quiz.questions as Question[];
    if (!pool.length) throw new NotFoundException('This course has no quiz yet');

    const order = pool.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      const j = randomInt(i + 1);
      [order[i], order[j]] = [order[j], order[i]];
    }
    const question_indexes = order.slice(0, QUESTIONS_PER_ATTEMPT);
    const [attempt] = await this.db
      .insert(s.quizAttempts)
      .values({ course_id: courseId, quiz_id: quiz.id, question_indexes, created_by_id: user.id })
      .returning();

    return {
      id: attempt.id,
      title: quiz.title,
      pass_mark: course.pass_mark,
      pool_size: pool.length,
      questions: question_indexes.map((i) => ({
        type: pool[i].type ?? 'multiple_choice',
        question: pool[i].question,
        options: pool[i].type === 'open_ended' ? undefined : (pool[i].options ?? []),
      })),
    };
  }

  @Post('quiz-attempts/:id/submit')
  @Throttle({ default: { limit: 10, ttl: 60 * 60 * 1000 } })
  @HttpCode(200)
  async submitQuiz(@SignedIn() user: User, @Param('id') attemptId: string, @Body('answers') raw: unknown) {
    const [attempt] = await this.db
      .select()
      .from(s.quizAttempts)
      .where(and(eq(s.quizAttempts.id, attemptId), eq(s.quizAttempts.created_by_id, user.id)));
    if (!attempt) throw new NotFoundException();
    if (attempt.submitted_date) throw new ConflictException('This attempt was already submitted');

    const course = await this.course(attempt.course_id, user);
    const quiz = await this.quiz(attempt.course_id);
    const pool = quiz.questions as Question[];
    const questions = attempt.question_indexes.map((i) => pool[i]).filter(Boolean);
    const answers = Array.isArray(raw) ? raw : [];

    const open = questions.flatMap((q, i) =>
      q.type === 'open_ended' && q.answer
        ? [
            {
              i,
              item: {
                question: q.question,
                model_answer: q.answer,
                answer: String(answers[i] ?? '').slice(0, 4000),
              },
            },
          ]
        : [],
    );
    let graded: OpenResult[];
    try {
      graded = await gradeOpenAnswers(open.map((o) => o.item));
    } catch (err) {
      log.error(`Grading failed for attempt ${attempt.id}: ${(err as Error)?.message ?? err}`);
      throw new BadGatewayException('We could not grade your written answers. Please try submitting again.');
    }
    const openResults = new Map(open.map((o, k) => [o.i, graded[k]]));

    const breakdown = questions.map((q, i) => {
      if (q.type === 'open_ended') {
        const r = openResults.get(i);
        return {
          type: 'open_ended',
          question: q.question,
          given: String(answers[i] ?? ''),
          correct: !!r?.correct,
          feedback: r?.feedback ?? '',
          answer: q.answer ?? '',
          explanation: q.explanation,
        };
      }
      return {
        type: 'multiple_choice',
        question: q.question,
        given: answers[i],
        correct: answers[i] === q.correct_index,
        answer: q.options?.[q.correct_index ?? -1] ?? '',
        explanation: q.explanation,
      };
    });
    const total = breakdown.length;
    const correct = breakdown.filter((b) => b.correct).length;
    const score = total ? Math.round((correct / total) * 100) : 0;
    const passed = score >= course.pass_mark;

    const [saved] = await this.db
      .update(s.quizAttempts)
      .set({ score, correct, total, passed, breakdown, submitted_date: new Date() })
      .where(and(eq(s.quizAttempts.id, attempt.id), isNull(s.quizAttempts.submitted_date)))
      .returning();
    if (!saved) throw new ConflictException('This attempt was already submitted');

    let certificate_id: string | null = null;
    // Only reviewed courses issue certificates; admins may still take drafts to preview them.
    if (passed && course.status === 'published') {
      await this.db
        .insert(s.certificates)
        .values({
          course_id: course.id,
          course_title: course.title,
          learner_name: user.full_name || 'Learner',
          issued_on: new Date().toISOString().slice(0, 10),
          verification_code: verificationCode(),
          score,
          created_by_id: user.id,
        })
        .onConflictDoNothing({ target: [s.certificates.created_by_id, s.certificates.course_id] });
      const [cert] = await this.db
        .select({ id: s.certificates.id })
        .from(s.certificates)
        .where(and(eq(s.certificates.course_id, course.id), eq(s.certificates.created_by_id, user.id)));
      certificate_id = cert.id;
    }
    return {
      score,
      correct,
      total,
      passed,
      pass_mark: course.pass_mark,
      pool_size: pool.length,
      certificate_id,
      breakdown: redactBreakdown(breakdown, passed),
    };
  }

  @Post('courses/:id/rating')
  @HttpCode(200)
  async rate(
    @SignedIn() user: User,
    @Param('id') courseId: string,
    @Body() body: { rating?: unknown; review?: unknown },
  ) {
    const rating = Number(body?.rating);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5)
      throw new BadRequestException('Rating must be a whole number from 1 to 5');
    const review = typeof body?.review === 'string' ? body.review.trim().slice(0, 2000) || null : null;
    await this.course(courseId, user);
    if (!(await this.enrollment(courseId, user))) throw new ForbiddenException('Enroll in this course first');

    const r = s.courseRatings;
    return this.db.transaction(async (tx) => {
      const [saved] = await tx
        .insert(r)
        .values({
          course_id: courseId,
          rating,
          review,
          learner_name: user.full_name || 'Learner',
          created_by_id: user.id,
        })
        .onConflictDoUpdate({ target: [r.created_by_id, r.course_id], set: { rating, review } })
        .returning();
      await tx
        .update(s.courses)
        .set({
          rating_total: sql`(select coalesce(sum(${r.rating}), 0)::int from ${r} where ${r.course_id} = ${courseId})`,
          rating_count: sql`(select count(*)::int from ${r} where ${r.course_id} = ${courseId})`,
        })
        .where(eq(s.courses.id, courseId));
      return saved;
    });
  }

  @Get('courses/:id/rating')
  async myRating(@SignedIn() user: User, @Param('id') courseId: string) {
    const [row] = await this.db
      .select()
      .from(s.courseRatings)
      .where(and(eq(s.courseRatings.course_id, courseId), eq(s.courseRatings.created_by_id, user.id)));
    return row ?? null;
  }

  @Get('certificates/verify/:code')
  async verify(@Param('code') code: string) {
    const [cert] = await this.db
      .select({
        course_title: s.certificates.course_title,
        learner_name: s.certificates.learner_name,
        issued_on: s.certificates.issued_on,
        verification_code: s.certificates.verification_code,
      })
      .from(s.certificates)
      .where(eq(s.certificates.verification_code, code.trim().toUpperCase()));
    if (!cert) throw new NotFoundException('No certificate with that code');
    return cert;
  }

  /** Courses a user can learn from: visible to them and published (admins can also preview drafts). */
  private async course(id: string, user: User) {
    const [course] = await this.db
      .select()
      .from(s.courses)
      .where(
        and(
          eq(s.courses.id, id),
          courseRead(user),
          isAdmin(user) ? undefined : eq(s.courses.status, 'published'),
        ),
      );
    if (!course) throw new NotFoundException('Course not found');
    return course;
  }

  private async assertCooledDown(courseId: string, user: User) {
    if (isAdmin(user)) return;
    const a = s.quizAttempts;
    const [last] = await this.db
      .select({ passed: a.passed, submitted_date: a.submitted_date })
      .from(a)
      .where(and(eq(a.course_id, courseId), eq(a.created_by_id, user.id), isNotNull(a.submitted_date)))
      .orderBy(desc(a.submitted_date))
      .limit(1);
    const wait = last && !last.passed ? last.submitted_date!.getTime() + RETAKE_COOLDOWN_MS - Date.now() : 0;
    if (wait > 0) {
      const minutes = Math.ceil(wait / 60_000);
      throw new HttpException(
        `Take a moment to review the lessons. You can retake the quiz in ${minutes} minute${minutes === 1 ? '' : 's'}.`,
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
  }

  private async enrollment(courseId: string, user: User) {
    const [row] = await this.db
      .select()
      .from(s.enrollments)
      .where(and(eq(s.enrollments.course_id, courseId), eq(s.enrollments.created_by_id, user.id)));
    return row ?? null;
  }

  private async lessonIds(courseId: string) {
    const rows = await this.db
      .select({ id: s.lessons.id })
      .from(s.lessons)
      .where(eq(s.lessons.course_id, courseId))
      .orderBy(asc(s.lessons.order), asc(s.lessons.created_date));
    return rows.map((r) => r.id);
  }

  private async quiz(courseId: string) {
    const [quiz] = await this.db.select().from(s.quizzes).where(eq(s.quizzes.course_id, courseId)).limit(1);
    if (!quiz) throw new NotFoundException('This course has no quiz yet');
    return quiz;
  }
}
