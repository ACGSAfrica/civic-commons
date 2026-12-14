"use client";
import React from "react";
import Link from "next/link";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import RichContent from "@/components/learn/RichContent";
import { toast } from "sonner";
import { api } from "@/api/client";
import { useAuth } from "@/lib/AuthContext";
import VideoPlayer from "@/components/learn/VideoPlayer";
import { Button } from "@/components/ui/button";
import { Dial, Meter, Notice, Page } from "@/components/app/kit";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Headphones,
  Lock,
} from "@/components/icons";

export default function LessonPlayer() {
  const { id } = useParams();
  const params = useSearchParams();
  const { user } = useAuth();
  const router = useRouter();
  const qc = useQueryClient();

  const { data: course } = useQuery({ queryKey: ["course", id], queryFn: () => api.entities.Course.get(id) });
  const { data: modules = [] } = useQuery({
    queryKey: ["modules", id],
    queryFn: async () =>
      (await api.entities.Module.filter({ course_id: id }, { sort: "order", limit: 50 })).items,
  });
  const { data: lessons = [], isLoading } = useQuery({
    queryKey: ["lessons", id],
    queryFn: async () =>
      (await api.entities.Lesson.filter({ course_id: id }, { sort: "order", limit: 200 })).items,
  });
  const { data: enrollment, isLoading: enrLoading } = useQuery({
    queryKey: ["enrollment", id, user?.id],
    enabled: !!user,
    queryFn: async () =>
      (await api.entities.Enrollment.filter({ course_id: id, created_by_id: user.id }, { limit: 1 }))
        .items[0] || null,
  });

  const base = [
    { label: "Courses", href: "/courses" },
    { label: course?.title || "Course", href: `/courses/${id}` },
  ];
  const gate = (title, text, cta) => (
    <Page crumbs={base} width="narrow">
      <Notice
        title={title}
        action={
          <Button asChild>
            <Link href={`/courses/${id}`}>{cta}</Link>
          </Button>
        }
      >
        {text}
      </Notice>
    </Page>
  );

  if (isLoading || enrLoading) {
    return (
      <Page crumbs={base} width="narrow">
        <div className="space-y-4">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="aspect-video w-full" />
        </div>
      </Page>
    );
  }
  if (!enrollment)
    return gate(
      "Enroll to start learning",
      "Enrolling is free and saves your progress after every lesson.",
      "Go to course",
    );

  const idx = Math.max(
    0,
    lessons.findIndex((l) => l.id === params.get("lesson")),
  );
  const lesson = lessons[idx];
  if (!lesson)
    return gate(
      "Lesson not found",
      "This lesson may have moved. Pick it again from the syllabus.",
      "Back to course",
    );
  const done = new Set(enrollment.completed_lesson_ids || []);
  const unlocked = idx === 0 || done.has(lessons[idx - 1].id) || done.has(lesson.id);
  if (!unlocked)
    return gate(
      "This lesson is locked",
      "Lessons open in order. Finish the previous one to unlock this one.",
      "Back to course",
    );

  const prev = lessons[idx - 1];
  const next = lessons[idx + 1];
  const nextOpen = next && (done.has(lesson.id) || done.has(next.id));
  const complete = async () => {
    try {
      await api.completeLesson(lesson.id);
    } catch (e) {
      return toast.error(e.message);
    }
    qc.invalidateQueries({ queryKey: ["enrollment", id] });
    qc.invalidateQueries({ queryKey: ["enrollments"] });
    qc.invalidateQueries({ queryKey: ["nextLesson"] });
    qc.invalidateQueries({ queryKey: ["me"] }); // streak
    if (next) router.push(`/courses/${id}/learn?lesson=${next.id}`);
    else router.push(`/courses/${id}/quiz`);
  };
  const step = (l, label, Icon) => (
    <Button asChild={!!l} variant="ghost" size="icon-sm" disabled={!l} aria-label={label} title={label}>
      {l ? (
        <Link href={`/courses/${id}/learn?lesson=${l.id}`}>
          <Icon />
        </Link>
      ) : (
        <Icon />
      )}
    </Button>
  );

  const isOpen = (i) => i === 0 || done.has(lessons[i - 1].id) || done.has(lessons[i].id);
  const groups = modules.length
    ? modules.map((m) => ({ id: m.id, title: m.title, items: lessons.filter((l) => l.module_id === m.id) }))
    : [{ id: "all", items: lessons }];

  return (
    <Page
      crumbs={[...base, { label: `Lesson ${idx + 1}` }]}
      width="wide"
      actions={
        <div className="flex items-center gap-2 lg:hidden">
          <span className="mr-1 text-xs tabular-nums text-muted-foreground">
            {idx + 1} / {lessons.length}
          </span>
          {step(prev, "Previous lesson", ChevronLeft)}
          {step(nextOpen ? next : null, "Next lesson", ChevronRight)}
        </div>
      }
      bodyClassName="flex p-0 md:p-0"
    >
      <aside
        aria-label="Course lessons"
        className="sticky top-16 hidden max-h-[calc(100svh-4rem)] w-72 shrink-0 self-start overflow-y-auto border-r px-3 py-6 lg:block"
      >
        <div className="space-y-3 px-2">
          <Link href={`/courses/${id}`} className="type-subhead block leading-snug hover:underline">
            {course?.title}
          </Link>
          <div className="space-y-1.5">
            <Meter total={lessons.length} done={done.size} label="Course progress" />
            <p className="text-xs tabular-nums text-muted-foreground">
              {done.size} of {lessons.length} complete
            </p>
          </div>
        </div>
        <nav className="mt-6 space-y-5">
          {groups.map((g) => (
            <div key={g.id} className="space-y-1">
              {g.title && <h2 className="type-eyebrow px-2 pb-1">{g.title}</h2>}
              {g.items.map((l) => {
                const i = lessons.indexOf(l);
                const open = isOpen(i);
                const current = l.id === lesson.id;
                const row = (
                  <>
                    {open ? (
                      <Dial
                        done={done.has(l.id) ? 1 : 0}
                        total={1}
                        label={done.has(l.id) ? "Done" : "Not done"}
                        className="mt-0.5"
                      />
                    ) : (
                      <Lock className="mt-0.5 size-3.5 shrink-0" aria-label="Locked" />
                    )}
                    <span className="min-w-0 flex-1">
                      {l.title}
                      <span className="mt-0.5 block text-xs tabular-nums text-muted-foreground">
                        {l.duration_minutes || 8} min
                      </span>
                    </span>
                  </>
                );
                const cls = cn(
                  "flex gap-3 rounded-xs px-2 py-2 text-sm leading-snug",
                  current
                    ? "bg-accent font-medium text-foreground"
                    : open
                      ? "text-foreground hover:bg-muted"
                      : "text-muted-foreground",
                );
                return open && !current ? (
                  <Link key={l.id} href={`/courses/${id}/learn?lesson=${l.id}`} className={cls}>
                    {row}
                  </Link>
                ) : (
                  <div key={l.id} className={cls} aria-current={current ? "page" : undefined}>
                    {row}
                  </div>
                );
              })}
            </div>
          ))}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <article className="mx-auto w-full max-w-3xl flex-1 space-y-8 px-4 py-6 md:px-10 md:py-10">
          <header className="animate-rise space-y-3">
            <p className="text-xs tabular-nums text-muted-foreground">
              Lesson {idx + 1} of {lessons.length}
              {lesson.duration_minutes ? ` · ${lesson.duration_minutes} min` : ""}
            </p>
            <h1 className="type-title">{lesson.title}</h1>
            <Meter
              total={lessons.length}
              done={done.size}
              className="max-w-48 lg:hidden"
              label="Course progress"
            />
          </header>
          {lesson.video_url && (
            <div className="overflow-hidden rounded-xs bg-brand">
              <VideoPlayer url={lesson.video_url} />
            </div>
          )}
          {lesson.audio_url && (
            <div className="space-y-2 rounded-xs border p-4">
              <p className="flex items-center gap-2 text-sm font-medium">
                <Headphones className="size-4 text-brand" /> Listen to this lesson
              </p>
              {/* preload="none" so low-bandwidth learners only download the audio if they press play. */}
              <audio controls preload="none" src={lesson.audio_url} className="w-full">
                <a href={lesson.audio_url}>Download the audio</a>
              </audio>
            </div>
          )}
          <RichContent markdown={lesson.content} />
        </article>

        <div className="sticky bottom-0 z-10 flex items-center justify-between gap-3 border-t bg-background/95 px-4 py-3 backdrop-blur md:px-8">
          {prev ? (
            <Button asChild variant="ghost">
              <Link href={`/courses/${id}/learn?lesson=${prev.id}`}>
                <ArrowLeft /> <span className="hidden sm:inline">Previous</span>
              </Link>
            </Button>
          ) : (
            <span />
          )}
          <Button onClick={complete}>
            <Check /> {next ? "Complete and continue" : "Complete and take the quiz"}{" "}
            <ArrowRight className="hidden sm:block" />
          </Button>
        </div>
      </div>
    </Page>
  );
}
