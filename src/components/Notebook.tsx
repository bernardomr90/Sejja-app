"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSession } from "./AuthProvider";
import { SectionTitle } from "./PageHeader";
import { Empty, ErrorBox, Loading } from "./States";
import { isStaff, type Question } from "@/data/types";
import { formatLongDate, formatShortDate } from "@/lib/dates";
import {
  markAnswersSeen,
  unseenAnswers,
  useBonuses,
  useFavorites,
  useLessons,
  useNotes,
  usePositions,
  useProgramLessons,
  useQuestions,
} from "@/lib/data";
import { lessonHref } from "@/lib/positions";
import { questionSource } from "@/lib/questions";

export function Notebook() {
  const user = useSession();
  const lessons = useLessons();
  const notes = useNotes();
  const positions = usePositions();
  const favs = useFavorites();
  const questions = useQuestions();
  const program = useProgramLessons();
  const bonuses = useBonuses();
  const staff = isStaff(user);
  const mine = (questions.data ?? []).filter((q) => q.userId === user?.id);
  const unseen = !staff && unseenAnswers(mine, user?.id).length > 0;
  const ready = !lessons.isPending && !notes.isPending && !positions.isPending && !questions.isPending;

  // Abrir o Caderno conta como ver as respostas: some o aviso do Início. As que eram novas
  // continuam com o selo "Nova" durante esta visita.
  const [newIds, setNewIds] = useState<Set<string>>(new Set());
  useEffect(() => {
    if (!ready || !unseen) return;
    setNewIds((prev) => new Set([...prev, ...unseenAnswers(mine, user?.id).map((q) => q.id)]));
    markAnswersSeen();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- uma vez por resposta nova
  }, [ready, unseen]);

  // Link do aviso do Início (/caderno#duvidas): rola até a seção.
  useEffect(() => {
    if (ready && window.location.hash === "#duvidas") document.getElementById("duvidas")?.scrollIntoView({ block: "start" });
  }, [ready]);

  if (lessons.isPending || notes.isPending || positions.isPending) return <Loading />;
  const error = lessons.error ?? notes.error ?? positions.error;
  if (error)
    return (
      <ErrorBox
        error={error}
        retry={() => {
          lessons.refetch();
          notes.refetch();
          positions.refetch();
        }}
      />
    );

  const noteMap = notes.data ?? {};
  const withNotes = (lessons.data ?? [])
    .filter((l) => noteMap[l.id])
    .sort((a, b) => noteMap[b.id].updatedAt.localeCompare(noteMap[a.id].updatedAt));
  const favPositions = (positions.data ?? []).filter((p) => favs.includes(p.id));
  const source = (q: Question) => questionSource(q, lessons.data ?? [], program.data ?? {}, bonuses.data ?? []);

  return (
    <>
      {!staff && (
        <section id="duvidas" className="scroll-mt-6">
          <SectionTitle aside={mine.length ? `${mine.length}` : undefined}>Minhas dúvidas</SectionTitle>
          {mine.length === 0 ? (
            <Empty>Nenhuma dúvida enviada. Na página de cada aula e de cada bônus há um campo para perguntar ao professor.</Empty>
          ) : (
            <ul className="space-y-3">
              {mine.map((q) => {
                const src = source(q);
                const isNew = q.answer && (newIds.has(q.id) || !q.answerSeenAt);
                return (
                  <li key={q.id} className="rounded-2xl border border-line bg-surface p-5">
                    <p className="flex flex-wrap items-center gap-x-2 text-[12px] text-muted">
                      <span className={q.answer ? "text-accent" : ""}>{q.answer ? "Respondida" : "Aguardando resposta"}</span>
                      {isNew && <span className="rounded-full bg-accent px-2 py-px text-[11px] font-medium text-ink">Nova</span>}
                      <span>· {formatShortDate(q.createdAt.slice(0, 10))}</span>
                    </p>
                    <p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed">{q.text}</p>
                    {q.answer && (
                      <div className="mt-4 border-l-2 border-accent pl-4">
                        <p className="eyebrow mb-1.5">Resposta do professor</p>
                        <p className="whitespace-pre-line text-[15px] leading-relaxed text-stone">{q.answer}</p>
                      </div>
                    )}
                    {src && (
                      <Link href={src.href} className="mt-4 block text-[13px] text-muted underline underline-offset-4">
                        {src.kind}: {src.label}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}

      <SectionTitle aside={withNotes.length ? `${withNotes.length}` : undefined}>Anotações</SectionTitle>
      {withNotes.length === 0 ? (
        <Empty>
          Nenhuma anotação ainda. Abra uma aula e escreva o que quer lembrar.
          <Link href="/aulas" className="mt-4 block text-stone underline underline-offset-4">
            Ir para as aulas
          </Link>
        </Empty>
      ) : (
        <ul className="space-y-3">
          {withNotes.map((l) => (
            <li key={l.id}>
              <Link href={lessonHref(l.id)} className="block rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-graphite">
                {l.sessions[0] && <p className="text-[12px] text-muted">{formatLongDate(l.sessions[0].date)}</p>}
                <h3 className="mt-1 text-[15px] font-medium">{l.theme}</h3>
                <p className="mt-3 line-clamp-4 whitespace-pre-line text-[14px] leading-relaxed text-stone">{noteMap[l.id].text}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <SectionTitle aside={favPositions.length ? `${favPositions.length}` : undefined}>Posições salvas</SectionTitle>
      {favPositions.length === 0 ? (
        <Empty>Use o marcador nas posições para guardar aqui as que quer revisar.</Empty>
      ) : (
        <ul className="divide-y divide-line rounded-2xl border border-line">
          {favPositions.map((p) => (
            <li key={p.id}>
              <Link href={`/tecnicas#${p.id}`} className="flex items-center justify-between px-5 py-4">
                <span className="text-[15px] font-medium">{p.name}</span>
                <span className="text-[12px] text-muted">{p.category}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
