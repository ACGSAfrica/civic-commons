export const BASE = `${process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8000'}/api`;

type GetToken = () => Promise<string | null>;
let getToken: GetToken = async () => null;
export const setTokenGetter = (fn: GetToken) => {
  getToken = fn;
};

class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

async function request<T>(path: string, { method = 'GET', body }: { method?: string; body?: unknown } = {}) {
  const token = await getToken();
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(BASE + path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const msg = data?.message;
    throw new ApiError((Array.isArray(msg) ? msg.join(', ') : msg) || res.statusText, res.status);
  }
  return data as T;
}

type Row = { id: string; created_date: string; updated_date: string; created_by_id: string | null };

export type Course = Row & {
  title: string;
  code: string | null;
  pillar: string;
  summary: string | null;
  objective: string | null;
  cover_image: string | null;
  language: string;
  duration_minutes: number | null;
  status: 'draft' | 'pending_review' | 'published' | 'rejected';
  is_starter: boolean;
  pass_mark: number;
  scope: 'general' | 'country_specific';
  country: string | null;
};
export type Module = Row & {
  course_id: string;
  title: string;
  description: string | null;
  order: number | null;
};
export type Lesson = Row & {
  course_id: string;
  module_id: string;
  title: string;
  order: number | null;
  video_url: string | null;
  content: string | null;
  duration_minutes: number;
};
export type Quiz = Row & { course_id: string; title: string | null; question_count?: number };
export type QuizAttempt = Row & {
  course_id: string;
  quiz_id: string | null;
  breakdown: unknown;
  submitted_date: string | null;
  score: number | null;
  correct: number | null;
  total: number | null;
  passed: boolean | null;
};
export type Enrollment = Row & {
  course_id: string;
  status: 'active' | 'completed';
  completed_lesson_ids: string[];
  last_lesson_id: string | null;
};
export type Certificate = Row & {
  course_id: string;
  course_title: string | null;
  learner_name: string | null;
  issued_on: string | null;
  verification_code: string;
  score: number | null;
};
export type User = Row & {
  clerk_id: string;
  email: string;
  full_name: string | null;
  role: 'admin' | 'user';
  access_level: 'basic' | 'full';
  country: string | null;
  preferred_language: string | null;
  pillar: string | null;
  onboarded: boolean;
  streak: number;
  last_active_on: string | null;
};

type Filter<T> = Partial<{ [K in keyof T]: T[K] extends string | number | boolean | null ? T[K] : never }>;

const entity = <T extends Row>(name: string) => {
  const base = `/entities/${name}`;
  const qs = (q: Filter<T> | undefined, extra: Record<string, string> = {}) =>
    new URLSearchParams({ q: JSON.stringify(q ?? {}), ...extra }).toString();
  return {
    filter: (q?: Filter<T>, { sort, limit }: { sort?: string; limit?: number } = {}) =>
      request<{ items: T[] }>(
        `${base}?${qs(q, { ...(sort && { sort }), ...(limit && { limit: String(limit) }) })}`,
      ),
    count: async (q?: Filter<T>) =>
      (await request<{ count: number }>(`${base}?${qs(q, { count: '1' })}`)).count,
    get: (id: string) => request<T>(`${base}/${id}`),
    create: (data: Partial<T>) => request<T>(base, { method: 'POST', body: data }),
    update: (id: string, data: Partial<T>) => request<T>(`${base}/${id}`, { method: 'PATCH', body: data }),
    delete: (id: string) => request<{ ok: true }>(`${base}/${id}`, { method: 'DELETE' }),
  };
};

export const api = {
  entities: {
    Course: entity<Course>('Course'),
    Module: entity<Module>('Module'),
    Lesson: entity<Lesson>('Lesson'),
    Quiz: entity<Quiz>('Quiz'),
    QuizAttempt: entity<QuizAttempt>('QuizAttempt'),
    Enrollment: entity<Enrollment>('Enrollment'),
    Certificate: entity<Certificate>('Certificate'),
  },
  me: () => request<User>('/me'),
  myLearning: () => request<(Enrollment & { lesson_count: number })[]>('/me/learning'),
  updateMe: (
    data: Partial<Pick<User, 'full_name' | 'country' | 'preferred_language' | 'pillar' | 'onboarded'>>,
  ) => request<User>('/me', { method: 'PATCH', body: data }),
  deleteMe: () => request<null>('/me', { method: 'DELETE' }),
  enroll: (courseId: string) => request<Enrollment>(`/courses/${courseId}/enroll`, { method: 'POST' }),
  completeLesson: (lessonId: string) =>
    request<Enrollment>(`/lessons/${lessonId}/complete`, { method: 'POST' }),
  verifyCertificate: (code: string) =>
    request<Certificate>(`/certificates/verify/${encodeURIComponent(code)}`),
};
