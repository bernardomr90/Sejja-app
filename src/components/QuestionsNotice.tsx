"use client";

import Link from "next/link";
import { useSession } from "./AuthProvider";
import { Card } from "./Card";
import { isStaff } from "@/data/types";
import { unseenAnswers, useQuestions } from "@/lib/data";

/**
 * Início: aviso de dúvidas, dentro do app (sem push).
 * Aluno: respostas que ele ainda não viu. Professor: dúvidas sem resposta.
 */
export function QuestionsNotice() {
  const user = useSession();
  const questions = useQuestions();
  const list = questions.data ?? [];
  const staff = isStaff(user);
  const n = staff ? list.filter((q) => !q.answer).length : unseenAnswers(list, user?.id).length;
  if (!n) return null;

  const title = staff
    ? `${n} ${n === 1 ? "dúvida sem resposta" : "dúvidas sem resposta"}`
    : n === 1
      ? "Sua dúvida foi respondida"
      : `${n} dúvidas respondidas`;
  const text = staff ? "Os alunos aguardam a resposta do professor." : "A resposta do professor está no Caderno.";

  return (
    <Card className="mt-6 border-accent/60" padding="p-0">
      <Link href={staff ? "/professor?aba=duvidas" : "/caderno#duvidas"} className="flex items-center justify-between gap-3 p-5">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-[15px] font-medium">
            <span className="inline-block h-2 w-2 shrink-0 rounded-full bg-accent" aria-hidden />
            {title}
          </p>
          <p className="mt-1 text-[13px] leading-relaxed text-stone">{text}</p>
        </div>
        <span aria-hidden className="text-muted">
          →
        </span>
      </Link>
    </Card>
  );
}
