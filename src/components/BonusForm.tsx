"use client";

import { useState } from "react";
import { ContentEditor, contentDraft, contentFrom, type ContentState } from "./ContentEditor";
import { FormError } from "./States";
import type { Bonus } from "@/data/types";
import { addDays, nowInRio } from "@/lib/dates";
import { isBonusOpen, rioDateTime, saveBonus } from "@/lib/data";
import { bonusWhen } from "./Bonuses";

const field =
  "w-full rounded-xl border border-line bg-surface px-4 py-3 text-[15px] text-paper placeholder:text-muted focus:border-graphite focus:outline-none";
const label = "mb-1.5 block text-[12px] font-medium text-muted";

/** Novo bônus ou edição: título, explicação, posições, vídeos e quando liberar. */
export function BonusForm({ initial, onDone, onCancel }: { initial?: Bonus; onDone: (id: string) => void; onCancel: () => void }) {
  const released = !!initial && isBonusOpen(initial);
  const scheduled = initial && !released ? nowInRio(new Date(initial.releaseAt)) : null;
  const [title, setTitle] = useState(initial?.title ?? "");
  const [summary, setSummary] = useState(initial?.summary ?? "");
  const [content, setContent] = useState<ContentState>(() => contentFrom(initial?.positions, initial?.videos));
  const [mode, setMode] = useState<"agora" | "programar">(scheduled ? "programar" : "agora");
  const [date, setDate] = useState(scheduled?.date ?? addDays(nowInRio().date, 1));
  const [time, setTime] = useState(scheduled?.time ?? "18:00");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return setError("Informe o nome da posição bônus.");
    if (content.link.trim()) return setError('Toque em "Adicionar" para incluir o link do vídeo, ou apague o campo.');
    let releaseAt: string | undefined;
    if (!released) {
      if (mode === "programar") {
        if (!date || !/^\d{2}:\d{2}$/.test(time)) return setError("Informe a data e a hora da liberação.");
        releaseAt = rioDateTime(date, time);
        if (Date.parse(releaseAt) <= Date.now()) return setError("A data programada já passou. Escolha outra ou libere agora.");
      } else {
        releaseAt = new Date().toISOString();
      }
    }
    setError(null);
    setBusy(true);
    try {
      onDone(await saveBonus({ id: initial?.id, title: title.trim(), summary: summary.trim(), releaseAt, ...contentDraft(content, title.trim()) }));
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-6 rounded-2xl border border-line p-4">
      <p className="eyebrow">{initial ? "Editar bônus" : "Novo bônus"}</p>

      <div>
        <label className={label} htmlFor="b-title">Posição</label>
        <input id="b-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex.: Ezequiel da montada" className={field} />
      </div>

      <div>
        <label className={label} htmlFor="b-summary">Explicação</label>
        <textarea
          id="b-summary"
          rows={3}
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          placeholder="Para quem é, quando usar, o detalhe que faz funcionar."
          className={`${field} resize-y leading-relaxed`}
        />
      </div>

      <ContentEditor
        value={content}
        onChange={setContent}
        videoTitle={title.trim() || "Posição bônus"}
        newPositionNote="A posição entra na biblioteca do Método SEJJA quando o bônus for liberado."
      />

      <div>
        <p className={label}>Quando liberar</p>
        {released ? (
          <p className="text-[14px] text-stone">{bonusWhen(initial!)}. A data não muda ao editar.</p>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-1 rounded-xl border border-line p-1" role="radiogroup" aria-label="Quando liberar">
              {(
                [
                  ["agora", "Agora"],
                  ["programar", "Programar"],
                ] as const
              ).map(([v, l]) => (
                <button
                  key={v}
                  type="button"
                  role="radio"
                  aria-checked={mode === v}
                  onClick={() => setMode(v)}
                  className={`rounded-lg py-2.5 text-[13px] ${mode === v ? "bg-paper font-medium text-ink" : "text-muted"}`}
                >
                  {l}
                </button>
              ))}
            </div>
            {mode === "programar" && (
              <div className="mt-2 grid grid-cols-2 gap-2">
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Data da liberação" className={field} />
                <input type="time" value={time} onChange={(e) => setTime(e.target.value)} aria-label="Hora da liberação" className={field} />
              </div>
            )}
            <p className="mt-1.5 text-[12px] leading-relaxed text-muted">
              Até liberar, o aluno vê só &quot;Posição bônus&quot; com cadeado, sem o nome nem a data.
            </p>
          </>
        )}
      </div>

      {error && <FormError>{error}</FormError>}

      <div className="flex gap-3 pt-2">
        <button type="submit" disabled={busy} className="flex-1 rounded-xl bg-accent px-4 py-3.5 text-[15px] font-medium text-ink disabled:opacity-60">
          {busy ? "Salvando..." : initial ? "Salvar alterações" : mode === "agora" && !released ? "Liberar bônus" : "Programar bônus"}
        </button>
        <button type="button" onClick={onCancel} className="rounded-xl border border-line px-4 py-3.5 text-[15px] text-stone">
          Cancelar
        </button>
      </div>
    </form>
  );
}
