"use client";

import { useState } from "react";
import { FormError } from "./States";
import { categories } from "@/data/config";
import type { LessonVideo, Position, PositionCategory } from "@/data/types";
import { usePositions, type LessonDraft } from "@/lib/data";
import { youTubeId, youTubeThumb } from "@/lib/youtube";

// Editor de posições e vídeos, usado no registro de aula e no conteúdo das semanas do programa.

const field =
  "w-full rounded-xl border border-line bg-surface px-4 py-3 text-[15px] text-paper placeholder:text-muted focus:border-graphite focus:outline-none";
const label = "mb-1.5 block text-[12px] font-medium text-muted";

const lines = (s: string) =>
  s
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

let seq = 0;
const key = () => `c${++seq}`;

export type PositionItem = {
  key: string;
  /** Posição da biblioteca; vazio = posição nova, criada ao salvar. */
  id?: string;
  name: string;
  category: PositionCategory;
  steps: string[];
  commonMistakes: string[];
};
export type VideoItem = { key: string; title: string; url: string; positionKey: string };

export interface ContentState {
  positions: PositionItem[];
  videos: VideoItem[];
  /** Link digitado e ainda não adicionado. */
  link: string;
}

export function contentFrom(positions: Position[] = [], videos: LessonVideo[] = []): ContentState {
  const items = positions.map((p) => ({ key: key(), ...p }));
  return {
    positions: items,
    videos: videos.map((v) => ({
      key: key(),
      title: v.title,
      url: v.src,
      positionKey: items.find((p) => p.id === v.positionId)?.key ?? "",
    })),
    link: "",
  };
}

/** Posições e vídeos no formato do rascunho enviado ao banco. */
export function contentDraft(c: ContentState, defaultTitle: string): Pick<LessonDraft, "positions" | "videos"> {
  return {
    positions: c.positions.map((p) =>
      p.id ? { id: p.id } : { name: p.name, category: p.category, steps: p.steps, commonMistakes: p.commonMistakes },
    ),
    videos: c.videos.map((v) => {
      const idx = c.positions.findIndex((p) => p.key === v.positionKey);
      return { title: v.title.trim() || defaultTitle, url: v.url, positionIndex: idx >= 0 ? idx : undefined };
    }),
  };
}

export function ContentEditor({
  value,
  onChange,
  videoTitle,
  newPositionNote,
}: {
  value: ContentState;
  onChange: (next: ContentState) => void;
  /** Título sugerido para um vídeo novo. */
  videoTitle: string;
  newPositionNote: string;
}) {
  const library = usePositions().data ?? [];
  const { positions, videos, link } = value;
  const setPositions = (fn: (list: PositionItem[]) => PositionItem[]) => onChange({ ...value, positions: fn(positions) });
  const setVideos = (fn: (list: VideoItem[]) => VideoItem[]) => onChange({ ...value, videos: fn(videos) });
  const setLink = (l: string) => onChange({ ...value, link: l });
  const [linkError, setLinkError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [newPos, setNewPos] = useState({ name: "", category: "Guarda" as PositionCategory, steps: "", mistakes: "" });

  const q = search.trim().toLowerCase();
  const suggestions = q
    ? library.filter((p) => !positions.some((x) => x.id === p.id) && p.name.toLowerCase().includes(q)).slice(0, 6)
    : [];

  function createPosition() {
    const name = newPos.name.trim();
    if (!name) return;
    // Se já existe na biblioteca com o mesmo nome, reaproveita.
    const existing = library.find((p) => p.name.toLowerCase() === name.toLowerCase());
    if (existing) {
      setPositions((list) => (list.some((x) => x.id === existing.id) ? list : [...list, { key: key(), ...existing }]));
    } else {
      setPositions((list) => [
        ...list,
        { key: key(), name, category: newPos.category, steps: lines(newPos.steps), commonMistakes: lines(newPos.mistakes) },
      ]);
    }
    setNewPos({ name: "", category: newPos.category, steps: "", mistakes: "" });
    setShowNew(false);
  }

  function addVideo() {
    const id = youTubeId(link);
    if (!id) return setLinkError("Link não reconhecido. Copie o link de compartilhamento do vídeo no YouTube.");
    onChange({
      ...value,
      videos: [...videos, { key: key(), title: videoTitle, url: `https://youtu.be/${id}`, positionKey: "" }],
      link: "",
    });
    setLinkError(null);
  }

  return (
    <>
      {/* Posições */}
      <div>
        <p className={label}>Posições</p>
        {positions.length > 0 && (
          <ul className="mb-3 flex flex-wrap gap-2">
            {positions.map((p) => (
              <li key={p.key} className="flex items-center gap-1.5 rounded-full bg-paper py-1 pl-3 pr-1.5 text-[13px] text-ink">
                {p.name}
                {!p.id && <span className="text-[11px] text-graphite/60">nova</span>}
                <button
                  type="button"
                  onClick={() => setPositions((list) => list.filter((x) => x.key !== p.key))}
                  aria-label={`Remover ${p.name}`}
                  className="flex h-5 w-5 items-center justify-center rounded-full hover:bg-ink/10"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
        {library.length > 0 && (
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar posição já ensinada"
            aria-label="Buscar posição já ensinada"
            className={field}
          />
        )}
        {suggestions.length > 0 && (
          <ul className="mt-2 divide-y divide-line rounded-xl border border-line">
            {suggestions.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => {
                    setPositions((list) => [...list, { key: key(), ...p }]);
                    setSearch("");
                  }}
                  className="flex w-full justify-between px-4 py-3 text-left text-[14px]"
                >
                  {p.name}
                  <span className="text-[12px] text-muted">{p.category}</span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {showNew ? (
          <div className="mt-3 space-y-3 rounded-2xl border border-line p-4">
            <p className="eyebrow">Nova posição</p>
            <input
              value={newPos.name}
              onChange={(e) => setNewPos({ ...newPos, name: e.target.value })}
              placeholder="Nome da posição"
              aria-label="Nome da posição"
              className={field}
            />
            <select
              value={newPos.category}
              onChange={(e) => setNewPos({ ...newPos, category: e.target.value as PositionCategory })}
              className={field}
              aria-label="Categoria"
            >
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <textarea
              rows={4}
              value={newPos.steps}
              onChange={(e) => setNewPos({ ...newPos, steps: e.target.value })}
              placeholder="Passo a passo, um por linha"
              aria-label="Passo a passo"
              className={`${field} resize-y`}
            />
            <textarea
              rows={2}
              value={newPos.mistakes}
              onChange={(e) => setNewPos({ ...newPos, mistakes: e.target.value })}
              placeholder="Erros comuns, um por linha (opcional)"
              aria-label="Erros comuns"
              className={`${field} resize-y`}
            />
            <p className="text-[12px] leading-relaxed text-muted">{newPositionNote}</p>
            <div className="flex gap-2">
              <button type="button" onClick={createPosition} className="rounded-full bg-paper px-4 py-2 text-[13px] font-medium text-ink">
                Adicionar
              </button>
              <button type="button" onClick={() => setShowNew(false)} className="rounded-full px-4 py-2 text-[13px] text-muted">
                Cancelar
              </button>
            </div>
          </div>
        ) : (
          <button type="button" onClick={() => setShowNew(true)} className="mt-3 text-[13px] text-stone underline underline-offset-4">
            Criar posição nova
          </button>
        )}
      </div>

      {/* Vídeos */}
      <div>
        <p className={label}>Vídeos</p>
        {videos.length > 0 && (
          <ul className="mb-3 space-y-3">
            {videos.map((v) => {
              const vid = youTubeId(v.url);
              return (
                <li key={v.key} className="flex gap-3 rounded-2xl border border-line p-3">
                  <div className="h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-graphite">
                    {vid && <img src={youTubeThumb(vid)} alt="" className="h-full w-full object-cover" />}
                  </div>
                  <div className="min-w-0 flex-1 space-y-2">
                    <input
                      value={v.title}
                      onChange={(e) => setVideos((list) => list.map((x) => (x.key === v.key ? { ...x, title: e.target.value } : x)))}
                      className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-[14px] focus:border-graphite focus:outline-none"
                      aria-label="Título do vídeo"
                    />
                    <div className="flex items-center gap-2">
                      <select
                        value={v.positionKey}
                        onChange={(e) => setVideos((list) => list.map((x) => (x.key === v.key ? { ...x, positionKey: e.target.value } : x)))}
                        className="min-w-0 flex-1 rounded-lg border border-line bg-surface px-2 py-1.5 text-[12px] text-stone focus:outline-none"
                        aria-label="Posição do vídeo"
                      >
                        <option value="">Aula inteira</option>
                        {positions.map((p) => (
                          <option key={p.key} value={p.key}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => setVideos((list) => list.filter((x) => x.key !== v.key))}
                        className="shrink-0 text-[12px] text-muted underline underline-offset-4"
                      >
                        Remover
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        <div className="flex gap-2">
          <input
            type="url"
            inputMode="url"
            value={link}
            onChange={(e) => {
              setLink(e.target.value);
              setLinkError(null);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addVideo();
              }
            }}
            placeholder="Cole o link do YouTube"
            aria-label="Link do vídeo no YouTube"
            className={`${field} min-w-0 flex-1`}
          />
          <button
            type="button"
            onClick={addVideo}
            disabled={!link.trim()}
            className="shrink-0 rounded-xl bg-paper px-4 text-[14px] font-medium text-ink disabled:opacity-40"
          >
            Adicionar
          </button>
        </div>
        {linkError && (
          <div className="mt-2">
            <FormError>{linkError}</FormError>
          </div>
        )}
        <details className="mt-3 rounded-xl border border-line px-4 py-3 text-[13px] leading-relaxed text-muted">
          <summary className="cursor-pointer text-stone">Como subir o vídeo</summary>
          <ol className="mt-2 list-decimal space-y-1 pl-4">
            <li>No app do YouTube, entre na conta da SEJJA, toque em + e escolha o vídeo da galeria.</li>
            <li>
              Em visibilidade, marque <span className="text-stone">Não listado</span>. Só quem tem o link assiste.
            </li>
            <li>Depois de publicar, toque em Compartilhar, copie o link e cole aqui.</li>
          </ol>
        </details>
      </div>
    </>
  );
}
