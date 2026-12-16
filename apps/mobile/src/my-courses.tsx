import { useQuery } from '@tanstack/react-query';
import { Image, type ImageStyle, type StyleProp, StyleSheet, View } from 'react-native';

import { api, type Course, type Enrollment, type User } from '@/lib/api';
import { courseImage } from '@/lib/civic';
import { useMe } from '@/lib/me';
import { useColors } from '@/theme';

export type MyCourse = { course: Course; enrollment: Enrollment; done: number; total: number };

// The learner's enrolled courses, newest activity first, with lesson progress.
export function useMyCourses() {
  const { data: me } = useMe();
  const enrollments = useQuery({
    queryKey: ['enrollments', me?.id],
    queryFn: api.myLearning,
    enabled: !!me,
  });
  const courses = useQuery({
    queryKey: ['courses'],
    queryFn: () => api.entities.Course.filter({ status: 'published' }),
  });

  const byId = new Map(courses.data?.items.map((course) => [course.id, course]));
  const mine: MyCourse[] = (enrollments.data ?? []).flatMap(({ lesson_count: total, ...enrollment }) => {
    const course = byId.get(enrollment.course_id);
    const done = Math.min(enrollment.completed_lesson_ids.length, total);
    return course ? [{ course, enrollment, total, done }] : [];
  });

  return {
    mine,
    courses: courses.data?.items ?? [],
    isPending: !me || enrollments.isPending || courses.isPending,
    error: enrollments.error ?? courses.error,
  };
}

// The server keeps the count; it only still counts if the learner finished a lesson today or yesterday (UTC).
export function currentStreak(me: User | undefined) {
  if (!me?.last_active_on) return 0;
  const yesterday = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
  return me.last_active_on >= yesterday ? me.streak : 0;
}

export function CourseCover({ course, style }: { course: Course; style: StyleProp<ImageStyle> }) {
  const c = useColors();
  return (
    <Image
      source={{ uri: courseImage(course) }}
      style={[style, { backgroundColor: c.bone }]}
      resizeMode="cover"
      accessibilityIgnoresInvertColors
    />
  );
}

export function ProgressBar({ value }: { value: number }) {
  const c = useColors();
  return (
    <View style={[styles.track, { backgroundColor: c.bone }]}>
      <View style={[styles.fill, { backgroundColor: c.primary, width: `${Math.round(value * 100)}%` }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 4, borderRadius: 2, overflow: 'hidden' },
  fill: { height: 4, borderRadius: 2 },
});
