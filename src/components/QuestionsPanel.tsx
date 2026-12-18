"use client";

import Link from "next/link";
import { useState } from "react";
import { Empty, ErrorBox, FormError, Loading } from "./States";
import type { Question } from "@/data/types";
import { formatShortDate } from "@/lib/dates";
import { answerQuestion, deleteQuestion, useBonuses, useLessons, useProgramLessons, useQuestions } from "@/lib/data";
import { questionSource } from "@/lib/questions";

/** Professor: dúvidas dos alunos, sem resposta primeiro. */
export function QuestionsPanel() {
  const questions = useQuestions();
  const lessons = useLessons();
  const program = useProgramLessons();
  const bonuses = useBonuses();

  if (questions.isPending) return <Loading />;
  if (questions.error) return <ErrorBox error={questions.error} retry={() => questions.refetch()} />;

  const all = questions.data ?? [];
  if (all.length === 0) return <Empty>Nenhuma dúvida enviada ainda. Os alunos perguntam pela página de cada aula.</Empty>;

  const source = (q: Question) => questionSource(q, lessons.data ?? [], program.data ?? {}, bonuses.data ?? []) ?? undefined;
  const open = all.filter((q) => !q.answer);
  const answered = all.filter((q) => q.answer);

  return (
    <>
      <h2 className="eyebrow mb-3">Sem resposta · {open.length}</h2>
      {open.length === 0 ? (
        <p className="text-[14px] text-muted">Todas as dúvidas foram respondidas.</p>
      ) : (
        <ul className="space-y-3">
          {open.map((q) => (
            <QuestionItem key={q.id} q={q} source={source(q)} />
          ))}
        </ul>
      )}
      {answered.length > 0 && (
        <>
          <h2 className="eyebrow mb-3 mt-10">Respondidas · {answered.length}</h2>
          <ul className="space-y-3">
            {answered.map((q) => (
              <QuestionItem key={q.id} q={q} source={source(q)} />
            ))}
          </ul>
        </>
      )}
    </>
  );
}

function QuestionItem({ q, source }: { q: Question; source?: { kind: string; label: string; href: string } }) {
  const [editing, setEditing] = useState(!q.answer);
  const [answer, setAnswer] = useState(q.answer ?? "");
  const [isPublic, setIsPublic] = useState(q.isPublic);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setBusy(true);
    setError(null);
    try {
      await answerQuestion(q.id, answer, isPublic);
      setEditing(false);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <li className="rounded-2xl border border-line bg-surface p-5">
      <p className="text-[12px] text-muted">
        {q.studentName ?? "Aluno"} · {formatShortDate(q.createdAt.slice(0, 10))}
        {source && (
          <>
            {" · "}
            {source.kind}:{" "}
            <Link href={source.href} className="underline underline-offset-4">
              {source.label}
            </Link>
          </>
        )}
      </p>
      <p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed">{q.text}</p>

      {editing ? (
        <div className="mt-4 space-y-3">
          <textarea
            rows={3}
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Sua resposta"
            aria-label="Resposta"
            className="w-full resize-y rounded-xl border border-line bg-ink p-3.5 text-[15px] leading-relaxed text-paper placeholder:text-muted focus:border-graphite focus:outline-none"
          />
          <label className="flex items-start gap-3 text-[13px] leading-relaxed text-stone">
            <input type="checkbox" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[#8A9A90]" />
            Mostrar a pergunta e a resposta para todos os alunos na página da aula (sem o nome do aluno)
          </label>
          {error && <FormError>{error}</FormError>}
          <div className="flex gap-3">
            <button
              type="button"
              disabled={busy || !answer.trim()}
              onClick={save}
              className="rounded-full bg-paper px-4 py-2 text-[13px] font-medium text-ink disabled:opacity-50"
            >
              {busy ? "Salvando..." : "Responder"}
            </button>
            {q.answer && (
              <button type="button" onClick={() => setEditing(false)} className="px-2 text-[13px] text-muted">
                Cancelar
              </button>
            )}
            <button
              type="button"
              onClick={async () => {
                if (!confirm("Excluir esta dúvida?")) return;
                try {
                  await deleteQuestion(q.id);
                } catch (err) {
                  setError((err as Error).message);
                }
              }}
              className="ml-auto px-2 text-[13px] text-muted underline underline-offset-4"
            >
              Excluir
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-4 border-l-2 border-accent pl-4">
          <p className="whitespace-pre-line text-[15px] leading-relaxed text-stone">{q.answer}</p>
          <p className="mt-2 text-[12px] text-muted">
            {q.isPublic ? "Visível para todos os alunos" : "Visível só para o aluno"} ·{" "}
            <button type="button" onClick={() => setEditing(true)} className="underline underline-offset-4">
              Editar
            </button>
          </p>
        </div>
      )}
    </li>
  );
}
