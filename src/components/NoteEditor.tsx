"use client";

import { useEffect, useRef, useState } from "react";
import { student } from "@/data/mock";
import { saveNote, sendQuestion, useNotes } from "@/lib/localStore";

export function NoteEditor({ lessonId }: { lessonId: string }) {
  const notes = useNotes();
  const stored = notes[lessonId]?.text ?? "";
  const [text, setText] = useState(stored);
  const [status, setStatus] = useState<"idle" | "saved">("idle");
  const [sent, setSent] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const loaded = useRef(false);

  // Carrega a anotação salva quando o armazenamento local fica disponível.
  useEffect(() => {
    if (!loaded.current && stored) {
      setText(stored);
      loaded.current = true;
    }
  }, [stored]);

  function onChange(value: string) {
    setText(value);
    loaded.current = true;
    setStatus("idle");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      saveNote(lessonId, value);
      setStatus("saved");
    }, 500);
  }

  function ask() {
    if (!text.trim()) return;
    sendQuestion({ lessonId, studentName: student.fullName, text: text.trim() });
    setSent(true);
  }

  return (
    <div>
      <textarea
        value={text}
        onChange={(e) => onChange(e.target.value)}
        rows={5}
        placeholder="O que você quer lembrar desta aula? Detalhes, sensações, dúvidas."
        className="w-full resize-y rounded-2xl border border-line bg-surface p-4 text-[15px] leading-relaxed text-paper placeholder:text-muted focus:border-graphite focus:outline-none"
      />
      <div className="mt-2 flex items-center justify-between gap-3">
        <p className="text-[12px] text-muted" aria-live="polite">
          {status === "saved" ? "Salvo neste aparelho." : "As anotações são só suas."}
        </p>
        <button
          type="button"
          onClick={ask}
          disabled={!text.trim() || sent}
          className="rounded-full border border-graphite px-3.5 py-1.5 text-[13px] text-stone transition-colors enabled:hover:border-stone disabled:opacity-40"
        >
          {sent ? "Dúvida enviada" : "Enviar como dúvida"}
        </button>
      </div>
    </div>
  );
}
