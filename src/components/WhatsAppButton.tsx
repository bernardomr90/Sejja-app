"use client";

import type { Lesson, LessonSession } from "@/data/types";
import { lessonMessage, whatsappHref } from "@/lib/share";

/** Abre o WhatsApp com a mensagem da aula pronta; o professor escolhe o grupo da turma. */
export function WhatsAppButton({
  lesson,
  session,
  tone = "outline",
}: {
  lesson: Lesson;
  session: LessonSession;
  tone?: "outline" | "solid";
}) {
  const href = whatsappHref(lessonMessage(lesson, session, typeof window === "undefined" ? "" : window.location.origin));
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={`flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-[15px] font-medium ${
        tone === "solid" ? "bg-accent text-ink" : "border border-line text-stone hover:border-graphite"
      }`}
    >
      <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinejoin="round" aria-hidden>
        <path d="M4 20l1.3-4A8 8 0 1 1 8 18.8z" />
      </svg>
      Enviar no WhatsApp da turma
    </a>
  );
}
