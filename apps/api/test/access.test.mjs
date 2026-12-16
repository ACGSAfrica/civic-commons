// Integration tests for the rules that protect certificates and course access.
// Runs the compiled controllers against a throwaway Postgres: TEST_DATABASE_URL (never DATABASE_URL).
import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, test } from 'node:test';
import { sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import * as s from '../dist/db/schema.js';
import { DELETED_POST, purgeUser } from '../dist/account.js';
import { AdminCoursesController } from '../dist/admin-courses.controller.js';
import { EntitiesController } from '../dist/entities.controller.js';
import { LearningController } from '../dist/learning.controller.js';

const url = process.env.TEST_DATABASE_URL;
if (!url || url === process.env.DATABASE_URL) {
  throw new Error('Set TEST_DATABASE_URL to a throwaway database (it is wiped on every run).');
}
const db = drizzle(url);
const entities = new EntitiesController(db);
const learning = new LearningController(db);
const adminCourses = new AdminCoursesController(db);

const rejects = (promise, status) => assert.rejects(promise, (err) => err.getStatus?.() === status);

let n = 0;
async function makeUser(fields = {}) {
  n += 1;
  const [user] = await db
    .insert(s.users)
    .values({ clerk_id: `test_${n}`, email: `u${n}@example.com`, full_name: `User ${n}`, ...fields })
    .returning();
  return user;
}

/** A course with one lesson and a two-question multiple-choice quiz (no AI grading needed). */
async function makeCourse(owner, fields = {}) {
  const [course] = await db
    .insert(s.courses)
    .values({
      title: 'Budgets 101',
      pillar: 'public_finance',
      created_by_id: owner.id,
      pass_mark: 50,
      ...fields,
    })
    .returning();
  const [mod] = await db
    .insert(s.modules)
    .values({ course_id: course.id, title: 'M1', order: 1, created_by_id: owner.id })
    .returning();
  const [lesson] = await db
    .insert(s.lessons)
    .values({ course_id: course.id, module_id: mod.id, title: 'L1', order: 1, created_by_id: owner.id })
    .returning();
  const questions = [0, 1].map((i) => ({
    type: 'multiple_choice',
    question: `Q${i}`,
    options: ['right', 'wrong'],
    correct_index: 0,
    explanation: 'because',
  }));
  await db.insert(s.quizzes).values({ course_id: course.id, questions, created_by_id: owner.id });
  return { course, lesson };
}

async function finishLessons(user, courseId, lessonId) {
  await learning.enroll(user, courseId);
  await learning.completeLesson(user, lessonId);
}

before(async () => {
  await migrate(db, { migrationsFolder: new URL('../drizzle', import.meta.url).pathname });
});
beforeEach(async () => {
  await db.execute(
    sql`truncate users, courses, modules, lessons, quizzes, quiz_attempts, enrollments, certificates, course_ratings, discussion_posts, post_reports, contact_messages cascade`,
  );
});
after(() => db.$client.end());

describe('course visibility', () => {
  test('anonymous visitors see published courses only', async () => {
    const admin = await makeUser({ role: 'admin' });
    await makeCourse(admin, { status: 'published' });
    await makeCourse(admin, { status: 'draft', title: 'Draft' });
    const { items } = await entities.list('Course', null);
    assert.deepEqual(
      items.map((c) => c.status),
      ['published'],
    );
  });

  test('country courses need full access', async () => {
    const admin = await makeUser({ role: 'admin' });
    const { course } = await makeCourse(admin, {
      status: 'published',
      scope: 'country_specific',
      country: 'Ghana',
    });
    const basic = await makeUser({ country: 'Ghana' });
    const full = await makeUser({ country: 'Ghana', access_level: 'full' });
    await rejects(entities.get('Course', course.id, basic), 404);
    assert.equal((await entities.get('Course', course.id, full)).id, course.id);
  });

  test('learners never receive quiz questions', async () => {
    const admin = await makeUser({ role: 'admin' });
    const { course } = await makeCourse(admin, { status: 'published' });
    const learner = await makeUser();
    const [quiz] = (await entities.list('Quiz', learner, JSON.stringify({ course_id: course.id }))).items;
    assert.equal(quiz.questions, undefined);
    assert.equal(quiz.question_count, 2);
  });
});

describe('course authoring', () => {
  test('a non-admin cannot publish', async () => {
    const author = await makeUser();
    const course = await entities.create('Course', author, { title: 'Mine', pillar: 'public_finance' });
    await rejects(entities.update('Course', course.id, author, { status: 'published' }), 403);
  });

  test("editing a published course's lessons sends it back to review", async () => {
    const author = await makeUser();
    const { course, lesson } = await makeCourse(author, { status: 'published' });
    await entities.update('Lesson', lesson.id, author, { title: 'Swapped' });
    assert.equal((await entities.get('Course', course.id, author)).status, 'pending_review');
  });
});

describe('quizzes and certificates', () => {
  test('no learning, and so no certificate, on an unpublished course, even for its author', async () => {
    const author = await makeUser({ access_level: 'full' });
    const { course } = await makeCourse(author, { status: 'draft', pass_mark: 0 });
    await rejects(learning.enroll(author, course.id), 404);
  });

  test('a pass issues one verifiable certificate; a second submit is refused', async () => {
    const admin = await makeUser({ role: 'admin' });
    const { course, lesson } = await makeCourse(admin, { status: 'published' });
    const learner = await makeUser({ access_level: 'full' });
    await finishLessons(learner, course.id, lesson.id);

    const attempt = await learning.startQuiz(learner, course.id);
    assert.equal(attempt.questions[0].correct_index, undefined);
    const result = await learning.submitQuiz(learner, attempt.id, [0, 0]);
    assert.equal(result.passed, true);
    assert.equal(result.breakdown[0].answer, 'right');
    await rejects(learning.submitQuiz(learner, attempt.id, [0, 0]), 409);

    const [cert] = await db.select().from(s.certificates);
    const verified = await learning.verify(cert.verification_code.toLowerCase());
    assert.equal(verified.learner_name, learner.full_name);
  });

  test('a fail hides the answer key and starts a retake cooldown', async () => {
    const admin = await makeUser({ role: 'admin' });
    const { course, lesson } = await makeCourse(admin, { status: 'published' });
    const learner = await makeUser({ access_level: 'full' });
    await finishLessons(learner, course.id, lesson.id);

    const attempt = await learning.startQuiz(learner, course.id);
    const result = await learning.submitQuiz(learner, attempt.id, [1, 1]);
    assert.equal(result.passed, false);
    assert.equal(result.breakdown[0].answer, undefined);
    assert.equal(result.breakdown[0].explanation, undefined);
    const [stored] = (await entities.list('QuizAttempt', learner)).items;
    assert.equal(stored.breakdown[0].answer, undefined);

    await rejects(learning.startQuiz(learner, course.id), 429);
    assert.equal(await db.$count(s.certificates), 0);
  });
});

describe('streaks', () => {
  test('a lesson a day grows the streak, the same day keeps it, a missed day resets it', async () => {
    const admin = await makeUser({ role: 'admin' });
    const { course, lesson } = await makeCourse(admin, { status: 'published' });
    const streakAfter = async (fields) => {
      const learner = await makeUser({ access_level: 'full', ...fields });
      await finishLessons(learner, course.id, lesson.id);
      const [row] = await db
        .select()
        .from(s.users)
        .where(sql`${s.users.id} = ${learner.id}`);
      return row.streak;
    };
    assert.equal(await streakAfter({}), 1);
    assert.equal(await streakAfter({ streak: 4, last_active_on: sql`current_date - 1` }), 5);
    assert.equal(await streakAfter({ streak: 4, last_active_on: sql`current_date` }), 4);
    assert.equal(await streakAfter({ streak: 4, last_active_on: sql`current_date - 2` }), 1);
  });
});

describe('my learning', () => {
  test("lists only the learner's own enrollments, with lesson counts", async () => {
    const admin = await makeUser({ role: 'admin' });
    const { course, lesson } = await makeCourse(admin, { status: 'published' });
    const learner = await makeUser({ access_level: 'full' });
    await finishLessons(learner, course.id, lesson.id);
    await learning.enroll(admin, course.id);

    const mine = await learning.myLearning(learner);
    assert.equal(mine.length, 1);
    assert.equal(mine[0].lesson_count, 1);
    assert.deepEqual(mine[0].completed_lesson_ids, [lesson.id]);
  });
});

describe('admin course editor', () => {
  test('validates the course and saves the tree in one go', async () => {
    const admin = await makeUser({ role: 'admin' });
    const tree = (course) => ({
      course: { pillar: 'public_finance', ...course },
      modules: [{ title: 'M1', lessons: [{ title: 'L1' }, { title: '  ' }] }],
    });
    await assert.rejects(adminCourses.create(admin, tree({ title: ' ' })), /Course title is required/);
    await assert.rejects(
      adminCourses.create(admin, tree({ title: 'T', scope: 'country_specific' })),
      /Pick a country/,
    );
    await assert.rejects(adminCourses.create(admin, tree({ title: 'T', pass_mark: 101 })), /Pass mark/);

    const saved = await adminCourses.create(admin, tree({ title: ' Budgets ', pass_mark: '60', extra: 'x' }));
    assert.equal(saved.course.title, 'Budgets');
    assert.equal(saved.course.pass_mark, 60);
    assert.equal(saved.modules[0].lessons.length, 1);
    await rejects(adminCourses.create(await makeUser(), tree({ title: 'T' })), 403);
  });
});

describe('account deletion', () => {
  test("purging a member removes their records but keeps their courses and others' replies", async () => {
    const author = await makeUser();
    const { course, lesson } = await makeCourse(author, { status: 'published' });
    const other = await makeUser();
    await finishLessons(author, course.id, lesson.id);
    await finishLessons(other, course.id, lesson.id);
    await learning.rate(author, course.id, { rating: 1 });
    await learning.rate(other, course.id, { rating: 5 });
    await db
      .insert(s.certificates)
      .values({ course_id: course.id, verification_code: 'ACC-X', created_by_id: author.id });
    const [post] = await db
      .insert(s.discussionPosts)
      .values({
        course_id: course.id,
        body: 'my phone is 024…',
        author_name: author.full_name,
        created_by_id: author.id,
      })
      .returning();
    await db
      .insert(s.discussionPosts)
      .values({ course_id: course.id, parent_id: post.id, body: 'reply', created_by_id: other.id });

    await purgeUser(db, author.clerk_id);
    await purgeUser(db, author.clerk_id); // the webhook may repeat it

    const [kept] = await db.select().from(s.courses);
    assert.equal(kept.created_by_id, null);
    assert.deepEqual([kept.rating_total, kept.rating_count], [5, 1]);
    assert.equal((await db.select().from(s.users)).length, 1);
    assert.equal((await db.select().from(s.certificates)).length, 0);
    assert.deepEqual(
      (await db.select().from(s.enrollments)).map((e) => e.created_by_id),
      [other.id],
    );
    const posts = await db.select().from(s.discussionPosts);
    assert.equal(posts.length, 2);
    const blanked = posts.find((p) => p.id === post.id);
    assert.deepEqual(
      [blanked.body, blanked.created_by_id, blanked.author_name],
      [DELETED_POST, null, 'Deleted account'],
    );
  });
});
