"use client";

import { useState } from "react";
import { FormError } from "./States";
import type { ClarityLevel, Lesson } from "@/data/types";
import { saveFeedback, sendQuestion, useFeedback } from "@/lib/data";

const LEVELS: { value: ClarityLevel; label: string }[] = [
  { value: "bem", label: "Entendi bem" },
  { value: "parte", label: "Entendi em parte" },
  { value: "nao", label: "Não entendi" },
];

const labelOf = (v: ClarityLevel) => LEVELS.find((l) => l.value === v)!.label;

/** Pesquisa de um toque no fim da aula. Se houver dificuldade, o aluno marca as posições. */
export function LessonFeedback({ lesson }: { lesson: Lesson }) {
  const feedback = useFeedback();
  const saved = feedback.data?.[lesson.id];
  const [editing, setEditing] = useState(false);
  const [level, setLevel] = useState<ClarityLevel | null>(null);
  const [positionIds, setPositionIds] = useState<string[]>([]);
  const [comment, setComment] = useState("");
  const [asQuestion, setAsQuestion] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (feedback.isPending) return null;

  if (saved && !editing) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-line px-5 py-4">
        <p className="text-[14px] text-stone">
          Sua resposta: <span className="text-paper">{labelOf(saved.level)}</span>. Obrigado.
        </p>
        <button
          type="button"
          onClick={() => {
            setEditing(true);
            setLevel(saved.level);
            setPositionIds(saved.positionIds);
            setComment(saved.comment ?? "");
          }}
          className="shrink-0 text-[13px] text-muted underline underline-offset-4"
        >
          Alterar
        </button>
      </div>
    );
  }

  async function submit(chosen: ClarityLevel) {
    setBusy(true);
    setError(null);
    try {
      await saveFeedback({ lessonId: lesson.id, level: chosen, positionIds, comment: comment.trim() || null });
      if (chosen !== "bem" && asQuestion && comment.trim()) await sendQuestion({ lessonId: lesson.id }, comment.trim());
      setEditing(false);
      setAsQuestion(false);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-2xl border border-line p-5">
      <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Como ficou essa aula para você?">
        {LEVELS.map((l) => (
          <button
            key={l.value}
            type="button"
            role="radio"
            aria-checked={level === l.value}
            disabled={busy}
            onClick={() => {
              setLevel(l.value);
              if (l.value === "bem") submit("bem");
            }}
            className={`rounded-xl border px-2 py-3 text-[13px] leading-tight transition-colors ${
              level === l.value ? "border-paper bg-paper text-ink" : "border-line text-stone hover:border-graphite"
            }`}
          >
            {l.label}
          </button>
        ))}
      </div>

      {level && level !== "bem" && (
        <div className="mt-5 space-y-4">
          {lesson.positions.length > 0 && (
            <div>
              <p className="mb-2 text-[13px] text-muted">Qual posição ficou confusa?</p>
              <div className="flex flex-wrap gap-2">
                {lesson.positions.map((p) => {
                  const on = positionIds.includes(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setPositionIds((ids) => (on ? ids.filter((x) => x !== p.id) : [...ids, p.id]))}
                      className={`rounded-full border px-3 py-1.5 text-[13px] ${
                        on ? "border-accent bg-accent text-ink" : "border-line text-stone"
                      }`}
                    >
                      {p.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          <textarea
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="O que ficou confuso? (opcional)"
            className="w-full resize-y rounded-xl border border-line bg-surface p-3.5 text-[15px] leading-relaxed text-paper placeholder:text-muted focus:border-graphite focus:outline-none"
          />
          {comment.trim() && (
            <label className="flex items-start gap-3 text-[14px] text-stone">
              <input
                type="checkbox"
                checked={asQuestion}
                onChange={(e) => setAsQuestion(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#8A9A90]"
              />
              Enviar também como dúvida ao professor
            </label>
          )}
          <button
            type="button"
            disabled={busy}
            onClick={() => submit(level)}
            className="w-full rounded-xl bg-paper py-3 text-[15px] font-medium text-ink disabled:opacity-60"
          >
            {busy ? "Enviando..." : "Enviar"}
          </button>
          <p className="text-[12px] leading-relaxed text-muted">
            A resposta é anônima para o professor. Ela ajuda a ajustar as próximas aulas.
          </p>
        </div>
      )}
      {error && (
        <div className="mt-4">
          <FormError>{error}</FormError>
        </div>
      )}
    </div>
  );
}
