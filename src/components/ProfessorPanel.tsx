"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LessonForm } from "./LessonForm";
import { SectionTitle } from "./PageHeader";
import type { Lesson } from "@/data/types";
import { formatShortDate } from "@/lib/dates";
import { deleteLesson, useHydrated, useLessons, useQuestions, useSession } from "@/lib/localStore";
import { lessonHref } from "@/lib/positions";

export function ProfessorPanel() {
  const router = useRouter();
  const lessons = useLessons();
  const questions = useQuestions();
  const hydrated = useHydrated();
  const [editing, setEditing] = useState<Lesson | "new" | null>(null);
  const session = useSession();

  const byId = Object.fromEntries(lessons.map((l) => [l.id, l]));
  const local = lessons.filter((l) => l.local);

  if (session?.role !== "professor") {
    return (
      <p className="rounded-2xl border border-dashed border-line p-6 text-center text-[14px] leading-relaxed text-muted">
        Área exclusiva dos professores da SEJJA.
      </p>
    );
  }

  if (editing) {
    return (
      <LessonForm
        key={editing === "new" ? "new" : editing.id}
        initial={editing === "new" ? undefined : editing}
        onCancel={() => setEditing(null)}
        onDone={(lesson) => {
          setEditing(null);
          router.push(lessonHref(lesson.id));
        }}
      />
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setEditing("new")}
        className="flex w-full items-center justify-between rounded-2xl bg-paper px-5 py-5 text-left text-ink"
      >
        <span>
          <span className="block text-[17px] font-semibold">Registrar aula</span>
          <span className="mt-0.5 block text-[13px] text-graphite/70">Tema, posições e link do vídeo</span>
        </span>
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-xl text-paper" aria-hidden>
          +
        </span>
      </button>

      <SectionTitle aside={hydrated && local.length ? `${local.length}` : undefined}>Registradas neste aparelho</SectionTitle>
      {!hydrated ? null : local.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line p-6 text-center text-[14px] leading-relaxed text-muted">
          Nenhuma aula registrada ainda. As aulas de exemplo do diário não podem ser editadas.
        </p>
      ) : (
        <ul className="divide-y divide-line rounded-2xl border border-line">
          {local.map((l) => (
            <li key={l.id} className="flex items-center justify-between gap-3 px-5 py-4">
              <Link href={lessonHref(l.id)} className="min-w-0">
                <p className="truncate text-[15px] font-medium">{l.theme}</p>
                <p className="mt-0.5 text-[12px] text-muted">
                  {formatShortDate(l.date)} · {l.className.replace("SEJJA ", "")} · {l.videos.length}{" "}
                  {l.videos.length === 1 ? "vídeo" : "vídeos"}
                </p>
              </Link>
              <div className="flex shrink-0 gap-3 text-[13px]">
                <button type="button" onClick={() => setEditing(l)} className="text-stone underline underline-offset-4">
                  Editar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (confirm(`Excluir a aula "${l.theme}"?`)) deleteLesson(l.id);
                  }}
                  className="text-muted underline underline-offset-4"
                >
                  Excluir
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <SectionTitle aside={`${questions.length}`}>Dúvidas dos alunos</SectionTitle>
      <ul className="space-y-3">
        {questions.map((q) => {
          const lesson = byId[q.lessonId];
          return (
            <li key={q.id} className="rounded-2xl border border-line bg-surface p-5">
              <p className="text-[13px] text-muted">
                {q.studentName}
                {lesson && (
                  <>
                    {" · "}
                    <Link href={lessonHref(lesson.id)} className="underline underline-offset-4">
                      {lesson.theme}
                    </Link>
                  </>
                )}
              </p>
              <p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed">{q.text}</p>
            </li>
          );
        })}
      </ul>
    </>
  );
}
