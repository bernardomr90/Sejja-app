"use client";

import { useState } from "react";
import { ContentEditor, contentDraft, contentFrom, type ContentState } from "./ContentEditor";
import { FormError } from "./States";
import { programLessons } from "@/data/program";
import type { ProgramLesson, ProgramWeek } from "@/data/types";
import { saveProgramLesson } from "@/lib/data";

const field =
  "w-full rounded-xl border border-line bg-surface px-4 py-3 text-[15px] text-paper placeholder:text-muted focus:border-graphite focus:outline-none";

/** Uma aula gravada do programa (aula 1, 2 ou 3 da semana): título, explicação, posições e vídeos. */
export function ProgramWeekForm({
  cycle,
  week,
  aula,
  initial,
  previous,
  onDone,
  onCancel,
}: {
  cycle: number;
  week: ProgramWeek;
  aula: number;
  initial?: ProgramLesson;
  /** A mesma aula da mesma semana do ciclo anterior, para reaproveitar. */
  previous?: ProgramLesson;
  onDone: () => void;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [summary, setSummary] = useState(initial?.summary ?? "");
  const [content, setContent] = useState<ContentState>(() => contentFrom(initial?.positions, initial?.videos));
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const days = programLessons.find((l) => l.n === aula)?.label ?? "";
  const defaultTitle = `Ciclo ${cycle} · Semana ${String(week.n).padStart(2, "0")} · Aula ${aula}`;

  function copyPrevious() {
    if (!previous) return;
    setTitle(previous.title);
    setSummary(previous.summary);
    setContent(contentFrom(previous.positions, previous.videos));
    setCopied(true);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (content.link.trim()) return setError('Toque em "Adicionar" para incluir o link do vídeo, ou apague o campo.');
    setError(null);
    setBusy(true);
    try {
      await saveProgramLesson({
        cycle,
        week: week.n,
        aula,
        title: title.trim(),
        summary: summary.trim(),
        ...contentDraft(content, title.trim() ? `${defaultTitle} · ${title.trim()}` : defaultTitle),
      });
      onDone();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-6 rounded-2xl border border-line p-4">
      <div>
        <p className="eyebrow mb-1">
          Aula {aula} · {days} · Ciclo {cycle}
        </p>
        <p className="text-[13px] leading-relaxed text-muted">Os alunos só veem quando a aula abrir.</p>
        {previous && (
          <button type="button" onClick={copyPrevious} className="mt-2 text-[13px] font-medium text-accent">
            {copied ? `Copiado do Ciclo ${cycle - 1}. Revise e salve.` : `Copiar do Ciclo ${cycle - 1}`}
          </button>
        )}
      </div>

      <div>
        <label className="mb-1.5 block text-[12px] font-medium text-muted" htmlFor="w-title">
          Título da aula
        </label>
        <input
          id="w-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={`Dentro do tema: ${week.theme}`}
          className={field}
        />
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
          placeholder="Explique a lógica da aula em poucas linhas."
          className={`${field} resize-y leading-relaxed`}
        />
      </div>

      <ContentEditor
        value={content}
        onChange={setContent}
        videoTitle={defaultTitle}
        newPositionNote="A posição entra na biblioteca do Método SEJJA quando a aula abrir para os alunos."
      />

      {error && <FormError>{error}</FormError>}

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={busy}
          className="flex-1 rounded-xl bg-accent px-4 py-3.5 text-[15px] font-medium text-ink disabled:opacity-60"
        >
          {busy ? "Salvando..." : "Salvar aula"}
        </button>
        <button type="button" onClick={onCancel} className="rounded-xl border border-line px-4 py-3.5 text-[15px] text-stone">
          Cancelar
        </button>
      </div>
    </form>
  );
}
