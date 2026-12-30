"use client";

import { useState } from "react";
import { FormError } from "./States";
import { categories } from "@/data/config";
import type { Fundamental, PositionCategory } from "@/data/types";
import { saveFundamental } from "@/lib/data";
import { youTubeId } from "@/lib/youtube";

const field =
  "w-full rounded-xl border border-line bg-surface px-4 py-3 text-[15px] text-paper placeholder:text-muted focus:border-graphite focus:outline-none";
const label = "mb-1.5 block text-[12px] font-medium text-muted";
const lines = (s: string) =>
  s
    .split("\n")
    .map((x) => x.trim())
    .filter(Boolean);

/** Cria ou edita um fundamento: nome, categoria, passo a passo, erros comuns e vídeo. */
export function FundamentalForm({
  initial,
  onDone,
  onCancel,
}: {
  initial?: Fundamental;
  onDone: () => void;
  /** Sem ele, Cancelar também chama onDone. */
  onCancel?: () => void;
}) {
  const p = initial?.position;
  const [name, setName] = useState(p?.name ?? "");
  const [category, setCategory] = useState<PositionCategory>(p?.category ?? "Base");
  const [steps, setSteps] = useState((p?.steps ?? []).join("\n"));
  const [mistakes, setMistakes] = useState((p?.commonMistakes ?? []).join("\n"));
  const [video, setVideo] = useState(initial?.videoUrl ?? "");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const fid = p?.id ?? "novo";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setError("Informe o nome.");
    if (video.trim() && !youTubeId(video)) return setError("Link do YouTube inválido.");
    setError(null);
    setBusy(true);
    try {
      await saveFundamental({
        positionId: p?.id,
        name: name.trim(),
        category,
        steps: lines(steps),
        commonMistakes: lines(mistakes),
        videoUrl: video.trim(),
      });
      onDone();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-2xl border border-line p-4">
      <p className="eyebrow">{p ? "Editar fundamento" : "Novo fundamento"}</p>
      <div>
        <label className={label} htmlFor={`f-name-${fid}`}>
          Nome
        </label>
        <input id={`f-name-${fid}`} value={name} onChange={(e) => setName(e.target.value)} className={field} />
      </div>
      <div>
        <label className={label} htmlFor={`f-cat-${fid}`}>
          Categoria
        </label>
        <select id={`f-cat-${fid}`} value={category} onChange={(e) => setCategory(e.target.value as PositionCategory)} className={field}>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>
      <div>
        <label className={label} htmlFor={`f-steps-${fid}`}>
          Passo a passo, um por linha
        </label>
        <textarea id={`f-steps-${fid}`} rows={5} value={steps} onChange={(e) => setSteps(e.target.value)} className={`${field} resize-y`} />
      </div>
      <div>
        <label className={label} htmlFor={`f-mist-${fid}`}>
          Erros comuns, um por linha (opcional)
        </label>
        <textarea id={`f-mist-${fid}`} rows={3} value={mistakes} onChange={(e) => setMistakes(e.target.value)} className={`${field} resize-y`} />
      </div>
      <div>
        <label className={label} htmlFor={`f-video-${fid}`}>
          Vídeo no YouTube (não listado)
        </label>
        <input
          id={`f-video-${fid}`}
          value={video}
          onChange={(e) => setVideo(e.target.value)}
          placeholder="https://youtu.be/..."
          inputMode="url"
          className={field}
        />
      </div>

      {error && <FormError>{error}</FormError>}

      <div className="flex gap-3 pt-1">
        <button
          type="submit"
          disabled={busy}
          className="flex-1 rounded-xl bg-accent px-4 py-3.5 text-[15px] font-medium text-ink disabled:opacity-60"
        >
          {busy ? "Salvando..." : "Salvar fundamento"}
        </button>
        <button type="button" onClick={onCancel ?? onDone} className="rounded-xl border border-line px-4 py-3.5 text-[15px] text-stone">
          Cancelar
        </button>
      </div>
    </form>
  );
}
