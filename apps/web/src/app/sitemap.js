import { getPublishedCourses, SITE_URL } from "@/lib/server-api";

export const revalidate = 3600;

export default async function sitemap() {
  const courses = await getPublishedCourses();
  return [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/courses`, changeFrequency: "daily", priority: 0.8 },
    ...courses.map((c) => ({ url: `${SITE_URL}/courses/${c.id}`, lastModified: c.updated_date })),
    { url: `${SITE_URL}/verify` },
    { url: `${SITE_URL}/privacy` },
    { url: `${SITE_URL}/terms` },
  ];
}
