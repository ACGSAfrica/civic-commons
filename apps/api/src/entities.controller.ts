import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, asc, desc, eq, getTableColumns, inArray, isNull, or, sql, type SQL } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import type { PgTable } from 'drizzle-orm/pg-core';
import { CurrentUser, isAdmin, SignedIn } from './auth.js';
import * as s from './db/schema.js';
import type { User } from './db/schema.js';

type Rule = {
  table: PgTable & Record<string, any>;
  read: (user: User | null) => SQL | undefined;
  write: 'owner' | 'admin' | 'none';
  child?: boolean;
  redact?: (row: any, user: User | null) => any;
};

const own = (t: any, user: User | null) => eq(t.created_by_id, user?.id ?? '__none__');
const ownOrAdmin = (t: any) => (user: User | null) => (isAdmin(user) ? undefined : own(t, user));
const adminOnly = (user: User | null) => (isAdmin(user) ? undefined : sql`false`);
const fullAccess = (user: User | null) => isAdmin(user) || user?.access_level === 'full';

export const courseRead = (user: User | null) => {
  if (isAdmin(user)) return undefined;
  const c = s.courses;
  const published = eq(c.status, 'published');
  return or(
    and(published, eq(c.scope, 'general')),
    user?.country && fullAccess(user)
      ? and(published, eq(c.scope, 'country_specific'), eq(c.country, user.country))
      : undefined,
    user ? own(c, user) : undefined,
  );
};
const inVisibleCourse = (t: any) => (user: User | null) => {
  const where = courseRead(user);
  return where && sql`${t.course_id} in (select ${s.courses.id} from ${s.courses} where ${where})`;
};

const redactQuiz = (row: any, user: User | null) =>
  isAdmin(user) || row.created_by_id === user?.id
    ? row
    : { ...row, questions: undefined, question_count: (row.questions ?? []).length };

/** Answers and explanations are shown only once the learner has passed, so retakes can't harvest the answer key. */
export const redactBreakdown = (breakdown: unknown, passed: boolean | null) =>
  passed || !Array.isArray(breakdown)
    ? breakdown
    : breakdown.map((item) => ({ ...item, answer: undefined, explanation: undefined }));

const RULES: Record<string, Rule> = {
  Course: { table: s.courses, read: courseRead, write: 'owner' },
  Module: { table: s.modules, read: inVisibleCourse(s.modules), write: 'owner', child: true },
  Lesson: { table: s.lessons, read: inVisibleCourse(s.lessons), write: 'owner', child: true },
  Quiz: {
    table: s.quizzes,
    read: inVisibleCourse(s.quizzes),
    write: 'owner',
    child: true,
    redact: redactQuiz,
  },
  QuizAttempt: {
    table: s.quizAttempts,
    read: ownOrAdmin(s.quizAttempts),
    write: 'none',
    redact: (row, user) => ({
      ...row,
      question_indexes: undefined,
      breakdown: isAdmin(user) ? row.breakdown : redactBreakdown(row.breakdown, row.passed),
    }),
  },
  CourseRating: { table: s.courseRatings, read: inVisibleCourse(s.courseRatings), write: 'none' },
  Enrollment: { table: s.enrollments, read: ownOrAdmin(s.enrollments), write: 'none' },
  Certificate: { table: s.certificates, read: ownOrAdmin(s.certificates), write: 'none' },
  ContactMessage: { table: s.contactMessages, read: adminOnly, write: 'none' },
};

const SYSTEM = new Set([
  'id',
  'created_date',
  'updated_date',
  'created_by_id',
  'created_by',
  'rating_total',
  'rating_count',
]);
const COURSE_ADMIN_FIELDS = ['review_feedback', 'is_starter'];
const isPrimitive = (v: unknown) => v === null || ['string', 'number', 'boolean'].includes(typeof v);

function rule(name: string) {
  const r = RULES[name];
  if (!r) throw new NotFoundException('Unknown entity');
  const cols = getTableColumns(r.table);
  const clean = (data: unknown, user: User) => {
    const row: Record<string, unknown> = Object.fromEntries(
      Object.entries(data ?? {}).filter(([k]) => k in cols && !SYSTEM.has(k)),
    );
    if (r.table === s.courses && !isAdmin(user)) {
      for (const k of COURSE_ADMIN_FIELDS) delete row[k];
      if (row.status !== undefined && !['draft', 'pending_review'].includes(row.status as string)) {
        throw new ForbiddenException('Only stewards can publish or reject courses');
      }
    }
    return row;
  };
  const canWrite = (user: User, row?: any) =>
    r.write === 'owner'
      ? isAdmin(user) || !row || row.created_by_id === user.id
      : r.write === 'admin' && isAdmin(user);
  const show = (row: any, user: User | null) => (r.redact ? r.redact(row, user) : row);
  return { ...r, cols, clean, canWrite, show };
}

// Postgres error codes -> messages that don't leak schema details.
const PG_ERRORS: Record<string, string> = {
  '23502': 'A required field is missing',
  '23505': 'That already exists',
  '22P02': 'A field has the wrong type',
};
const badRequest = (err: any): never => {
  const code = err?.cause?.code ?? err?.code;
  throw new BadRequestException(PG_ERRORS[code] ?? 'Could not save that');
};

@Controller('entities/:entity')
export class EntitiesController {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}

  @Get()
  async list(
    @Param('entity') name: string,
    @CurrentUser() user: User | null,
    @Query('q') rawQ?: string,
    @Query('sort') sort = '-created_date',
    @Query('limit') limit?: string,
    @Query('count') count?: string,
  ) {
    const e = rule(name);
    let q: Record<string, unknown>;
    try {
      q = JSON.parse(rawQ || '{}');
    } catch {
      throw new BadRequestException('Invalid q');
    }
    const filters = Object.entries(q).map(([k, v]) => {
      if (!(k in e.cols) || !isPrimitive(v)) throw new BadRequestException(`Invalid filter: ${k}`);
      return v === null ? isNull(e.cols[k]) : eq(e.cols[k], v);
    });
    const where = and(...filters, e.read(user));
    if (count) return { count: await this.db.$count(e.table, where) };

    const field = sort.replace(/^-/, '');
    if (!(field in e.cols)) throw new BadRequestException('Invalid sort');
    const items = await this.db
      .select()
      .from(e.table)
      .where(where)
      .orderBy(sort.startsWith('-') ? desc(e.cols[field]) : asc(e.cols[field]))
      .limit(Math.min(Number(limit) || 100, 500));
    return { items: items.map((row) => e.show(row, user)) };
  }

  @Post()
  async create(@Param('entity') name: string, @SignedIn() user: User, @Body() body: unknown) {
    const e = rule(name);
    if (!e.canWrite(user)) throw new ForbiddenException();
    const rows = (Array.isArray(body) ? body : [body]).map((d) => ({
      ...e.clean(d, user),
      created_by_id: user.id,
      ...('created_by' in e.cols && { created_by: user.email }),
    }));
    if (!rows.length) return [];
    if (e.child)
      await this.assertCourseWritable(
        user,
        rows.map((r: Record<string, unknown>) => r.course_id),
      );
    const created = await this.db.insert(e.table).values(rows).returning().catch(badRequest);
    if (e.child)
      await this.reReview(
        user,
        rows.map((r: Record<string, unknown>) => r.course_id),
      );
    return Array.isArray(body) ? created.map((r) => e.show(r, user)) : e.show(created[0], user);
  }

  @Get(':id')
  async get(@Param('entity') name: string, @Param('id') id: string, @CurrentUser() user: User | null) {
    const { e, row } = await this.load(name, id, user);
    return e.show(row, user);
  }

  @Patch(':id')
  async update(
    @Param('entity') name: string,
    @Param('id') id: string,
    @SignedIn() user: User,
    @Body() body: unknown,
  ) {
    const { e, row } = await this.load(name, id, user);
    if (!e.canWrite(user, row)) throw new ForbiddenException();
    const data = e.clean(body, user);
    if (!Object.keys(data).length) return e.show(row, user);
    if (e.child && data.course_id !== undefined) await this.assertCourseWritable(user, [data.course_id]);
    await this.db.update(e.table).set(data).where(eq(e.cols.id, id)).returning().catch(badRequest);
    await this.reReview(user, e.child ? [row.course_id, data.course_id] : e.table === s.courses ? [id] : []);
    return e.show((await this.load(name, id, user)).row, user);
  }

  @Delete(':id')
  async remove(@Param('entity') name: string, @Param('id') id: string, @SignedIn() user: User) {
    const { e, row } = await this.load(name, id, user);
    if (!e.canWrite(user, row)) throw new ForbiddenException();
    await this.db.delete(e.table).where(eq(e.cols.id, id));
    if (e.child) await this.reReview(user, [row.course_id]);
    return { ok: true };
  }

  /** A non-admin edit to a published course sends it back to the review queue. */
  private async reReview(user: User, ids: unknown[]) {
    if (isAdmin(user)) return;
    const wanted = [...new Set(ids.filter((id): id is string => typeof id === 'string'))];
    if (!wanted.length) return;
    await this.db
      .update(s.courses)
      .set({ status: 'pending_review' })
      .where(and(inArray(s.courses.id, wanted), eq(s.courses.status, 'published')));
  }

  private async assertCourseWritable(user: User, ids: unknown[]) {
    const wanted = [...new Set(ids)];
    if (wanted.some((id) => typeof id !== 'string')) throw new BadRequestException('course_id is required');
    if (isAdmin(user)) return;
    const owned = await this.db.$count(
      s.courses,
      and(inArray(s.courses.id, wanted as string[]), eq(s.courses.created_by_id, user.id)),
    );
    if (owned !== wanted.length) throw new ForbiddenException('Not your course');
  }

  private async load(name: string, id: string, user: User | null) {
    const e = rule(name);
    const [row] = await this.db
      .select()
      .from(e.table)
      .where(and(eq(e.cols.id, id), e.read(user)))
      .limit(1);
    if (!row) throw new NotFoundException();
    return { e, row };
  }
}
