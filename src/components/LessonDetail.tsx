"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useSession } from "./AuthProvider";
import { LessonFeedback } from "./LessonFeedback";
import { LessonQuestions } from "./LessonQuestions";
import { NoteEditor } from "./NoteEditor";
import { PageHeader, SectionTitle } from "./PageHeader";
import { PositionDetail } from "./PositionDetail";
import { ErrorBox, Loading } from "./States";
import { VideoBlock } from "./VideoBlock";
import { WhatsAppButton } from "./WhatsAppButton";
import { isStaff } from "@/data/types";
import { formatLongDate, formatShortDate } from "@/lib/dates";
import { useLesson } from "@/lib/data";
import { lessonHref } from "@/lib/positions";

export function LessonDetail() {
  const params = useSearchParams();
  const id = params.get("id");
  const { lesson, isPending, error, refetch } = useLesson(id);
  const user = useSession();

  if (isPending) return <Loading />;
  if (error) return <ErrorBox error={error} retry={() => refetch()} />;
  if (!lesson) {
    return (
      <>
        <PageHeader eyebrow="Aula" title="Aula não encontrada." subtitle="Ela pode ter sido removida pelo professor." />
        <Link href="/aulas" className="text-[15px] text-stone underline underline-offset-4">
          Voltar ao diário
        </Link>
      </>
    );
  }

  const session = lesson.sessions.find((s) => s.id === params.get("s")) ?? lesson.sessions[0];
  const others = lesson.sessions.filter((s) => s.id !== session.id);
  const staff = isStaff(user);
  const positionName = Object.fromEntries(lesson.positions.map((p) => [p.id, p.name]));

  return (
    <>
      <PageHeader
        eyebrow={`${session.className} · ${session.time}`}
        title={lesson.theme}
        subtitle={`${formatLongDate(session.date)} · Prof. ${lesson.coach}`}
      />

      {others.length > 0 && (
        <p className="-mt-4 mb-8 text-[13px] leading-relaxed text-muted">
          Também dada em:{" "}
          {others.map((s, i) => (
            <span key={s.id}>
              {i > 0 && ", "}
              <Link href={lessonHref(lesson.id, s.id)} className="text-stone underline underline-offset-4">
                {formatShortDate(s.date)} {s.className.replace("SEJJA ", "")}
              </Link>
            </span>
          ))}
        </p>
      )}

      {staff && (
        <div className="mb-8">
          <WhatsAppButton lesson={lesson} session={session} />
        </div>
      )}

      <div className="space-y-5">
        {lesson.videos.length > 0 ? (
          lesson.videos.map((v) => (
            <VideoBlock key={v.id} video={v} caption={v.positionId ? positionName[v.positionId] : undefined} />
          ))
        ) : (
          <VideoBlock />
        )}
      </div>

      {lesson.summary && <p className="mt-8 whitespace-pre-line text-[17px] leading-relaxed text-stone">{lesson.summary}</p>}

      {lesson.positions.length > 0 && (
        <>
          <SectionTitle aside={`${lesson.positions.length} ${lesson.positions.length === 1 ? "posição" : "posições"}`}>
            O que foi ensinado
          </SectionTitle>
          <div className="space-y-3">
            {lesson.positions.map((p, i) => (
              <PositionDetail key={p.id} position={p} index={i} />
            ))}
          </div>
        </>
      )}

      {!staff && (
        <>
          <SectionTitle>Como ficou essa aula para você?</SectionTitle>
          <LessonFeedback lesson={lesson} />
        </>
      )}

      <SectionTitle>Minhas anotações</SectionTitle>
      <NoteEditor key={lesson.id} lessonId={lesson.id} />

      <SectionTitle>Dúvidas</SectionTitle>
      <LessonQuestions target={{ lessonId: lesson.id }} />

      <Link href="/aulas" className="mt-10 inline-block text-[14px] text-muted underline underline-offset-4">
        Todas as aulas
      </Link>
    </>
  );
}
