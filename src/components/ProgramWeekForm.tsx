"use client";

import { useState } from "react";
import { ContentEditor, contentDraft, contentFrom, type ContentState } from "./ContentEditor";
import { FormError } from "./States";
import type { ProgramContent, ProgramWeek } from "@/data/types";
import { saveProgramWeek } from "@/lib/data";

const field =
  "w-full rounded-xl border border-line bg-surface px-4 py-3 text-[15px] text-paper placeholder:text-muted focus:border-graphite focus:outline-none";

/** Conteúdo gravado de uma semana do programa: explicação, posições e vídeos. */
export function ProgramWeekForm({
  week,
  initial,
  onDone,
  onCancel,
}: {
  week: ProgramWeek;
  initial?: ProgramContent;
  onDone: () => void;
  onCancel: () => void;
}) {
  const [summary, setSummary] = useState(initial?.summary ?? "");
  const [content, setContent] = useState<ContentState>(() => contentFrom(initial?.positions, initial?.videos));
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const defaultTitle = `Semana ${String(week.n).padStart(2, "0")} · ${week.theme}`;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (content.link.trim()) return setError('Toque em "Adicionar" para incluir o link do vídeo, ou apague o campo.');
    setError(null);
    setBusy(true);
    try {
      await saveProgramWeek({ week: week.n, summary: summary.trim(), ...contentDraft(content, defaultTitle) });
      onDone();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-6 rounded-2xl border border-line p-4">
      <div>
        <p className="eyebrow mb-1">Conteúdo da semana</p>
        <p className="text-[13px] leading-relaxed text-muted">
          Vale para todos os ciclos. Os alunos só veem quando a semana abrir.
        </p>
      </div>

      <div>
        <label className="mb-1.5 block text-[12px] font-medium text-muted" htmlFor="w-summary">
          O que será ensinado
        </label>
        <textarea
          id="w-summary"
          rows={4}
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          placeholder="Explique a lógica da semana em poucas linhas."
          className={`${field} resize-y leading-relaxed`}
        />
      </div>

      <ContentEditor
        value={content}
        onChange={setContent}
        videoTitle={defaultTitle}
        newPositionNote="A posição entra na biblioteca do Método Raiz quando a semana abrir para os alunos."
      />

      {error && <FormError>{error}</FormError>}

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={busy}
          className="flex-1 rounded-xl bg-accent px-4 py-3.5 text-[15px] font-medium text-ink disabled:opacity-60"
        >
          {busy ? "Salvando..." : "Salvar semana"}
        </button>
        <button type="button" onClick={onCancel} className="rounded-xl border border-line px-4 py-3.5 text-[15px] text-stone">
          Cancelar
        </button>
      </div>
    </form>
  );
}
