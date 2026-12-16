import { BASE, type Course } from '@/lib/api';

// Copies of the lists in apps/web/src/lib/civic.js. The API rejects anything else (apps/api/src/users.controller.ts).
export const COUNTRIES = [
  'Ghana',
  'DR Congo',
  'Zambia',
  'Zimbabwe',
  'Nigeria',
  'Kenya',
  'South Africa',
  'Senegal',
  "Côte d'Ivoire",
  'Tanzania',
  'Uganda',
  'Rwanda',
  'Ethiopia',
  'Egypt',
  'Morocco',
  'Other',
];

export const LANGUAGES = ['English', 'Twi', 'Ewe', 'Dagbani', 'Yoruba', 'Igbo', 'Hausa'];

// Courses without a cover get a stable pick from their pillar's photos, as on the web (apps/web/src/lib/civic.js).
const photos = (name: string, n: number) =>
  Array.from({ length: n }, (_, i) => `${BASE}/uploads/media/courses/${name}-${i + 1}.jpg`);
const COURSE_IMAGES: Record<string, string[]> = {
  critical_minerals: photos('minerals', 2),
  public_finance: photos('finance', 3),
  subnational_governance: photos('subnational', 4),
  climate_environment: photos('climate', 4),
  access_to_information: photos('information', 2),
};

export function courseImage(course: Pick<Course, 'id' | 'title' | 'pillar' | 'cover_image'>) {
  if (course.cover_image) return course.cover_image;
  const list = COURSE_IMAGES[course.pillar] ?? COURSE_IMAGES.subnational_governance;
  const hash = [...(course.id || course.title)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 0);
  return list[hash % list.length];
}

export const PILLARS: Record<string, { label: string; short: string }> = {
  critical_minerals: { label: 'Critical Minerals Governance', short: 'Minerals' },
  public_finance: { label: 'Public Financial Management', short: 'Public Finance' },
  subnational_governance: { label: 'Subnational Governance', short: 'Subnational' },
  climate_environment: { label: 'Climate & Environment', short: 'Climate' },
  access_to_information: { label: 'Access to Information', short: 'Information' },
};
