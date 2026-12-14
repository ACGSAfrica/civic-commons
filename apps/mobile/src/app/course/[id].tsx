import { useQuery } from '@tanstack/react-query';
import { Stack, useLocalSearchParams } from 'expo-router';
import { StyleSheet } from 'react-native';

import { Body, Card, ErrorText, Screen, Title } from '@/components';
import { api } from '@/lib/api';
import { Bone, CardsSkeleton, Skeleton } from '@/loading';
import { CourseCover } from '@/my-courses';

export default function CourseDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const course = useQuery({ queryKey: ['course', id], queryFn: () => api.entities.Course.get(id) });
  const lessons = useQuery({
    queryKey: ['lessons', id],
    queryFn: () => api.entities.Lesson.filter({ course_id: id }, { sort: 'order', limit: 500 }),
  });

  return (
    <Screen underHeader>
      <Stack.Screen options={{ title: course.data?.title ?? '' }} />
      {course.isPending ? (
        <>
          <Skeleton>
            <Bone height={200} />
            <Bone width="70%" height={30} />
            <Bone height={16} />
            <Bone width="80%" height={16} />
          </Skeleton>
          <CardsSkeleton />
        </>
      ) : course.error ? (
        <ErrorText>Could not load this course. {course.error.message}</ErrorText>
      ) : (
        <>
          <CourseCover course={course.data} style={styles.cover} />
          <Title>{course.data.title}</Title>
          {course.data.summary ? <Body muted>{course.data.summary}</Body> : null}
          <Body style={{ fontWeight: '600', marginTop: 8 }}>Lessons</Body>
          {lessons.isPending ? (
            <CardsSkeleton />
          ) : lessons.error ? (
            <ErrorText>{lessons.error.message}</ErrorText>
          ) : lessons.data.items.length === 0 ? (
            <Body muted>No lessons yet.</Body>
          ) : (
            lessons.data.items.map((lesson, i) => (
              <Card key={lesson.id}>
                <Body>
                  {i + 1}. {lesson.title}
                </Body>
                <Body muted>{lesson.duration_minutes} min</Body>
              </Card>
            ))
          )}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  cover: { width: '100%', aspectRatio: 16 / 9, borderRadius: 2, marginBottom: 4 },
});
