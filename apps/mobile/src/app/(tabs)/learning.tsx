import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, ErrorText } from '@/components';
import { PILLARS } from '@/lib/civic';
import { CardsSkeleton } from '@/loading';
import { CourseCover, ProgressBar, useMyCourses } from '@/my-courses';
import { font, useColors } from '@/theme';

export default function MyLearning() {
  const c = useColors();
  const { mine, isPending, error } = useMyCourses();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.background }} edges={['top', 'left', 'right']}>
      <View style={[styles.bar, { borderBottomColor: c.border }]}>
        <Text accessibilityRole="header" style={[styles.barTitle, { color: c.text }]}>
          My learning
        </Text>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        {isPending ? (
          <CardsSkeleton count={3} />
        ) : error ? (
          <ErrorText>Could not load your courses. {error.message}</ErrorText>
        ) : mine.length === 0 ? (
          <View style={styles.empty}>
            <Text style={[styles.title, styles.center, { color: c.text }]}>Nothing here yet</Text>
            <Text style={[styles.meta, styles.center, { color: c.muted }]}>
              Courses you start show up here, so you can pick up where you left off.
            </Text>
            <Button title="Browse courses" onPress={() => router.push('/courses')} />
          </View>
        ) : (
          mine.map(({ course, enrollment, done, total }) => {
            const pct = total ? done / total : 0;
            return (
              <Pressable
                key={course.id}
                accessibilityRole="button"
                onPress={() => router.push({ pathname: '/course/[id]', params: { id: course.id } })}
                style={({ pressed }) => [styles.row, { opacity: pressed ? 0.6 : 1 }]}
              >
                <CourseCover course={course} style={styles.thumb} />
                <View style={styles.text}>
                  <Text style={[styles.title, { color: c.text }]} numberOfLines={2}>
                    {course.title}
                  </Text>
                  <Text style={[styles.meta, { color: c.muted }]}>{PILLARS[course.pillar]?.label}</Text>
                  {enrollment.status === 'completed' ? (
                    <Text style={[styles.action, { color: c.primary }]}>Completed</Text>
                  ) : done === 0 ? (
                    <Text style={[styles.action, { color: c.primary }]}>Start course</Text>
                  ) : (
                    <View style={styles.progress}>
                      <ProgressBar value={pct} />
                      <Text style={[styles.small, { color: c.muted }]}>
                        {Math.round(pct * 100)}% complete
                      </Text>
                    </View>
                  )}
                </View>
              </Pressable>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  bar: {
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  barTitle: { fontFamily: font, fontSize: 17, fontWeight: '600' },
  content: { padding: 20, gap: 20 },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 14 },
  thumb: { width: 104, height: 60, borderRadius: 4 },
  text: { flex: 1, gap: 3 },
  title: { fontFamily: font, fontSize: 16, fontWeight: '700', lineHeight: 21 },
  meta: { fontFamily: font, fontSize: 14 },
  action: { fontFamily: font, fontSize: 15, fontWeight: '700', marginTop: 2 },
  progress: { gap: 5, marginTop: 6 },
  small: { fontFamily: font, fontSize: 13 },
  empty: { alignItems: 'stretch', gap: 12, paddingTop: 80 },
  center: { textAlign: 'center' },
});
