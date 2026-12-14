import { useQuery } from "@tanstack/react-query";
import { api } from "@/api/client";
import { useAuth } from "@/lib/AuthContext";

export function usePublishedCourses() {
  return useQuery({
    queryKey: ["courses", "published"],
    queryFn: async () =>
      (await api.entities.Course.filter({ status: "published" }, { sort: "-created_date", limit: 100 }))
        .items,
  });
}

function useMyEnrollments() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["enrollments", user?.id],
    enabled: !!user,
    queryFn: api.myLearning,
  });
}

export function useMyCertificates() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["certificates", user?.id],
    enabled: !!user,
    queryFn: async () =>
      (
        await api.entities.Certificate.filter(
          { created_by_id: user.id },
          { sort: "-created_date", limit: 100 },
        )
      ).items,
  });
}

// The first lesson the learner hasn't completed, plus the course's lesson count.
export function useNextLesson(enrollment, course) {
  return useQuery({
    queryKey: ["nextLesson", course?.id, enrollment?.completed_lesson_ids],
    enabled: !!course && !!enrollment,
    queryFn: async () => {
      const { items } = await api.entities.Lesson.filter(
        { course_id: course.id },
        { sort: "order", limit: 100 },
      );
      const done = new Set(enrollment.completed_lesson_ids || []);
      return { lesson: items.find((l) => !done.has(l.id)) || null, total: items.length };
    },
  });
}

export function useLearnerSummary() {
  const { user } = useAuth();
  const courses = usePublishedCourses();
  const enrollments = useMyEnrollments();
  const certs = useMyCertificates();

  const all = courses.data || [];
  const enr = enrollments.data || [];
  const byId = Object.fromEntries(all.map((c) => [c.id, c]));
  const active = enr.filter((e) => byId[e.course_id]);
  const inProgress = active.filter((e) => e.status !== "completed");
  const next = inProgress[0];
  const lessonsDone = enr.reduce((n, e) => n + (e.completed_lesson_ids?.length || 0), 0);
  const certList = certs.data || [];

  const checklist = [
    { label: "Set up your profile", done: !!user?.onboarded, href: "/onboarding" },
    { label: "Enroll in a course", done: enr.length > 0, href: "/courses" },
    {
      label: "Finish your first lesson",
      done: lessonsDone > 0,
      href: next ? `/courses/${next.course_id}/learn` : "/courses",
    },
    {
      label: "Earn a certificate",
      done: certList.length > 0,
      href: next ? `/courses/${next.course_id}/quiz` : "/courses",
    },
  ];

  return {
    courses: all,
    byId,
    enrollments: enr,
    active,
    inProgress,
    completed: active.length - inProgress.length,
    next,
    lessonsDone,
    certs: certList,
    checklist,
    checklistDone: checklist.filter((c) => c.done).length,
    isLoading: courses.isLoading || enrollments.isLoading,
  };
}
