"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { NoteEditor } from "./NoteEditor";
import { PageHeader, SectionTitle } from "./PageHeader";
import { PositionDetail } from "./PositionDetail";
import { VideoBlock } from "./VideoBlock";
import { formatLongDate } from "@/lib/dates";
import { useHydrated, useLesson } from "@/lib/localStore";
import { lessonPositions } from "@/lib/positions";

export function LessonDetail() {
  const id = useSearchParams().get("id");
  const lesson = useLesson(id);
  const hydrated = useHydrated();

  if (!lesson) {
    if (!hydrated) return null;
    return (
      <>
        <PageHeader eyebrow="Aula" title="Aula não encontrada." />
        <Link href="/aulas" className="text-[15px] text-stone underline underline-offset-4">
          Voltar ao diário
        </Link>
      </>
    );
  }

  const pos = lessonPositions(lesson);

  return (
    <>
      <PageHeader
        eyebrow={`${lesson.className} · ${lesson.time}`}
        title={lesson.theme}
        subtitle={`${formatLongDate(lesson.date)} · Prof. ${lesson.coach}`}
      />

      <div className="space-y-5">
        {lesson.videos.length > 0 ? lesson.videos.map((v) => <VideoBlock key={v.id} video={v} />) : <VideoBlock />}
      </div>

      <p className="mt-8 text-[17px] leading-relaxed text-stone">{lesson.summary}</p>

      {pos.length > 0 && (
        <>
          <SectionTitle aside={`${pos.length} ${pos.length === 1 ? "posição" : "posições"}`}>O que foi ensinado</SectionTitle>
          <div className="space-y-3">
            {pos.map((p, i) => (
              <PositionDetail key={p.id} position={p} index={i} />
            ))}
          </div>
        </>
      )}

      <SectionTitle>Minhas anotações</SectionTitle>
      <NoteEditor key={lesson.id} lessonId={lesson.id} />

      <Link href="/aulas" className="mt-10 inline-block text-[14px] text-muted underline underline-offset-4">
        Todas as aulas
      </Link>
    </>
  );
}
