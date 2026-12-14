import { useUser } from '@clerk/expo';
import { FireIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { Button, ErrorText, Screen } from '@/components';
import { PILLARS } from '@/lib/civic';
import { useMe } from '@/lib/me';
import { Bone, Skeleton } from '@/loading';
import { CourseCover, currentStreak, ProgressBar, useMyCourses, type MyCourse } from '@/my-courses';
import { font, useColors } from '@/theme';

const open = (id: string) => router.push({ pathname: '/course/[id]', params: { id } });

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

export default function Home() {
  const c = useColors();
  const { user } = useUser();
  const { data: me } = useMe();
  const { mine, courses, isPending, error } = useMyCourses();
  const firstName = me?.full_name?.split(' ')[0] ?? user?.firstName;
  const streak = currentStreak(me);

  const inProgress = mine.filter((m) => m.enrollment.status === 'active');
  const enrolled = new Set(mine.map((m) => m.course.id));
  // The learner's own topic first, then everything else they haven't started.
  const explore = courses
    .filter((course) => !enrolled.has(course.id))
    .sort((a, b) => Number(b.pillar === me?.pillar) - Number(a.pillar === me?.pillar))
    .slice(0, 6);

  return (
    <Screen>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text accessibilityRole="header" style={[styles.hello, { color: c.text }]}>
            {greeting()}
          </Text>
          {firstName ? <Text style={[styles.name, { color: c.muted }]}>{firstName}</Text> : null}
        </View>
        <View
          accessible
          accessibilityLabel={`${streak}-day learning streak`}
          style={[styles.streak, { backgroundColor: streak ? c.selected : c.surface }]}
        >
          <HugeiconsIcon icon={FireIcon} size={18} color={streak ? c.primary : c.muted} strokeWidth={2} />
          <Text style={[styles.streakText, { color: streak ? c.primary : c.muted }]}>{streak}</Text>
        </View>
      </View>

      {error ? <ErrorText>Could not load your courses. {error.message}</ErrorText> : null}

      <Text style={[styles.section, { color: c.text }]}>Continue</Text>
      {isPending ? (
        <Skeleton>
          <Bone width="65%" height={260} />
        </Skeleton>
      ) : inProgress.length === 0 ? (
        <View style={[styles.empty, { backgroundColor: c.surface }]}>
          <Text style={[styles.cardTitle, { color: c.text }]}>Start your first course</Text>
          <Text style={[styles.meta, { color: c.muted }]}>Pick one below or browse every topic.</Text>
          <Button title="Browse courses" variant="ghost" onPress={() => router.push('/courses')} />
        </View>
      ) : (
        <Carousel items={inProgress} />
      )}

      {explore.length ? <Text style={[styles.section, { color: c.text }]}>Explore</Text> : null}
      {explore.map((course) => (
        <Pressable
          key={course.id}
          accessibilityRole="button"
          onPress={() => open(course.id)}
          style={({ pressed }) => [styles.row, { backgroundColor: c.surface, opacity: pressed ? 0.7 : 1 }]}
        >
          <CourseCover course={course} style={styles.thumb} />
          <View style={styles.rowText}>
            <Text style={[styles.rowTitle, { color: c.text }]} numberOfLines={2}>
              {course.title}
            </Text>
            <Text style={[styles.meta, { color: c.muted }]}>
              {[PILLARS[course.pillar]?.short, course.duration_minutes && `${course.duration_minutes} min`]
                .filter(Boolean)
                .join(' · ')}
            </Text>
          </View>
        </Pressable>
      ))}
    </Screen>
  );
}

function Carousel({ items }: { items: MyCourse[] }) {
  const c = useColors();
  const width = Math.min(useWindowDimensions().width * 0.62, 280);
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      snapToInterval={width + 12}
      decelerationRate="fast"
      style={styles.bleed}
      contentContainerStyle={styles.carousel}
    >
      {items.map(({ course, done, total }) => (
        <Pressable
          key={course.id}
          accessibilityRole="button"
          accessibilityLabel={`${course.title}, ${done} of ${total} lessons done`}
          onPress={() => open(course.id)}
          style={({ pressed }) => [
            styles.card,
            { width, backgroundColor: c.surface, opacity: pressed ? 0.8 : 1 },
          ]}
        >
          <CourseCover course={course} style={styles.cover} />
          <View style={styles.progressRow}>
            <Text style={[styles.label, { color: c.primary }]}>PROGRESS</Text>
            <Text style={[styles.label, { color: c.muted }]}>
              {done}/{total}
            </Text>
          </View>
          <ProgressBar value={total ? done / total : 0} />
          <Text style={[styles.cardTitle, { color: c.text }]} numberOfLines={2}>
            {course.title}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 4 },
  hello: { fontFamily: font, fontSize: 32, fontWeight: '700', letterSpacing: -0.5 },
  name: { fontFamily: font, fontSize: 17, marginTop: 2 },
  streak: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 36,
    paddingHorizontal: 12,
    borderRadius: 18,
    marginTop: 4,
  },
  streakText: { fontFamily: font, fontSize: 16, fontWeight: '700' },
  section: { fontFamily: font, fontSize: 20, fontWeight: '700', marginTop: 12 },
  bleed: { marginHorizontal: -20 },
  carousel: { paddingHorizontal: 20, gap: 12 },
  card: { borderRadius: 20, padding: 12, gap: 8 },
  cover: { height: 170, borderRadius: 14 },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  label: { fontFamily: font, fontSize: 12, fontWeight: '600', letterSpacing: 0.6 },
  cardTitle: { fontFamily: font, fontSize: 17, fontWeight: '600' },
  empty: { borderRadius: 20, padding: 16, gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 10, borderRadius: 18 },
  thumb: { width: 64, height: 64, borderRadius: 12 },
  rowText: { flex: 1, gap: 2 },
  rowTitle: { fontFamily: font, fontSize: 16, fontWeight: '600' },
  meta: { fontFamily: font, fontSize: 14 },
});
