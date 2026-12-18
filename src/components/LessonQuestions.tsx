"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSession } from "./AuthProvider";
import { FormError } from "./States";
import { isStaff, type QuestionTarget } from "@/data/types";
import { markAnswersSeen, questionIn, sendQuestion, unseenAnswers, useQuestions } from "@/lib/data";

/**
 * Dúvidas de uma aula do Diário, de uma aula do programa ou de um bônus: as do aluno (com
 * a resposta) e as respostas que o professor tornou públicas.
 */
export function LessonQuestions({ target }: { target: QuestionTarget }) {
  const user = useSession();
  const questions = useQuestions();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const staff = isStaff(user);
  const list = (questions.data ?? []).filter((q) => questionIn(q, target));
  // O aluno viu aqui uma resposta nova: some o aviso do Início.
  const unseenHere = !staff && unseenAnswers(list, user?.id).length > 0;
  useEffect(() => {
    if (unseenHere) markAnswersSeen();
  }, [unseenHere]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    setBusy(true);
    setError(null);
    try {
      await sendQuestion(target, text.trim());
      setText("");
      setSent(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      {list.map((q) => {
        const mine = q.userId === user?.id;
        return (
          <article key={q.id} className="rounded-2xl border border-line bg-surface p-5">
            <p className="text-[12px] text-muted">
              {staff ? q.studentName ?? "Aluno" : mine ? "Sua dúvida" : "Dúvida de um aluno"}
              {q.isPublic && q.answer && " · resposta pública"}
            </p>
            <p className="mt-1.5 whitespace-pre-line text-[15px] leading-relaxed">{q.text}</p>
            {q.answer ? (
              <div className="mt-4 border-l-2 border-accent pl-4">
                <p className="eyebrow mb-1.5">Resposta do professor</p>
                <p className="whitespace-pre-line text-[15px] leading-relaxed text-stone">{q.answer}</p>
              </div>
            ) : (
              <p className="mt-3 text-[13px] text-muted">
                {staff ? (
                  <Link href="/professor?aba=duvidas" className="underline underline-offset-4">
                    Responder
                  </Link>
                ) : (
                  "Aguardando resposta."
                )}
              </p>
            )}
          </article>
        );
      })}

      {!staff && (
        <form onSubmit={submit} className="space-y-2">
          <textarea
            rows={3}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setSent(false);
            }}
            placeholder="Ficou alguma dúvida? Pergunte ao professor."
            className="w-full resize-y rounded-2xl border border-line bg-surface p-4 text-[15px] leading-relaxed text-paper placeholder:text-muted focus:border-graphite focus:outline-none"
          />
          <div className="flex items-center justify-between gap-3">
            <p className="text-[12px] text-muted" aria-live="polite">
              {sent ? "Dúvida enviada. A resposta aparece aqui." : "Só o professor vê a sua dúvida."}
            </p>
            <button
              type="submit"
              disabled={!text.trim() || busy}
              className="shrink-0 rounded-full border border-graphite px-4 py-2 text-[13px] text-stone transition-colors enabled:hover:border-stone disabled:opacity-40"
            >
              {busy ? "Enviando..." : "Enviar dúvida"}
            </button>
          </div>
          {error && <FormError>{error}</FormError>}
        </form>
      )}

      {staff && list.length === 0 && <p className="text-[14px] text-muted">Nenhuma dúvida nesta aula.</p>}
    </div>
  );
}
