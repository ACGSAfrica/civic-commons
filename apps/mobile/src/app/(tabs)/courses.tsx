import { useQuery } from '@tanstack/react-query';
import { StyleSheet } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { Body, Button, Card, ErrorText, Screen, Title } from '@/components';
import { api } from '@/lib/api';
import { PILLARS } from '@/lib/civic';
import { CardsSkeleton } from '@/loading';
import { CourseCover } from '@/my-courses';

export default function Courses() {
  // Setup links here with the topic the learner chose.
  const { pillar } = useLocalSearchParams<{ pillar?: string }>();
  const topic = pillar ? PILLARS[pillar] : undefined;
  const { data, isPending, error } = useQuery({
    queryKey: ['courses'],
    queryFn: () => api.entities.Course.filter({ status: 'published' }),
  });
  const courses = (data?.items ?? []).filter((course) => !topic || course.pillar === pillar);

  return (
    <Screen>
      <Title>{topic?.label ?? 'Courses'}</Title>
      {isPending ? (
        <CardsSkeleton />
      ) : error ? (
        <ErrorText>Could not load courses. {error.message}</ErrorText>
      ) : courses.length === 0 ? (
        <Body muted>{topic ? 'No courses on this topic yet.' : 'No published courses yet.'}</Body>
      ) : (
        courses.map((course) => (
          <Card
            key={course.id}
            onPress={() => router.push({ pathname: '/course/[id]', params: { id: course.id } })}
          >
            <CourseCover course={course} style={styles.cover} />
            <Body style={{ fontWeight: '600' }}>{course.title}</Body>
            {course.summary ? (
              <Body muted numberOfLines={2}>
                {course.summary}
              </Body>
            ) : null}
          </Card>
        ))
      )}
      {topic ? (
        <Button
          title="Show all courses"
          variant="text"
          onPress={() => router.setParams({ pillar: undefined })}
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  cover: { width: '100%', aspectRatio: 16 / 9, borderRadius: 2, marginBottom: 8 },
});
