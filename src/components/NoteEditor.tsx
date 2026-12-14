"use client";

import { useEffect, useRef, useState } from "react";
import { saveNote, useNotes } from "@/lib/data";

export function NoteEditor({ lessonId }: { lessonId: string }) {
  const notes = useNotes();
  const [text, setText] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const touched = useRef(false);

  // Carrega a anotação salva quando chega do banco (sem sobrescrever o que já foi digitado).
  const stored = notes.data?.[lessonId]?.text;
  useEffect(() => {
    if (!touched.current && stored !== undefined) setText(stored);
  }, [stored]);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  function onChange(value: string) {
    setText(value);
    touched.current = true;
    setStatus("idle");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      setStatus("saving");
      try {
        await saveNote(lessonId, value);
        setStatus("saved");
      } catch {
        setStatus("error");
      }
    }, 800);
  }

  const message = {
    idle: "Só você vê as suas anotações.",
    saving: "Salvando...",
    saved: "Salvo.",
    error: "Não foi possível salvar. Verifique a conexão.",
  }[status];

  return (
    <div>
      <textarea
        value={text}
        onChange={(e) => onChange(e.target.value)}
        rows={5}
        disabled={notes.isPending}
        placeholder="O que você quer lembrar desta aula? Detalhes, sensações, ajustes."
        className="w-full resize-y rounded-2xl border border-line bg-surface p-4 text-[15px] leading-relaxed text-paper placeholder:text-muted focus:border-graphite focus:outline-none disabled:opacity-60"
      />
      <p className={`mt-2 text-[12px] ${status === "error" ? "text-[#C38E55]" : "text-muted"}`} aria-live="polite">
        {message}
      </p>
    </div>
  );
}
