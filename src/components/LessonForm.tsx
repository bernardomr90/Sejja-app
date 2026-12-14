"use client";

import { useMemo, useState } from "react";
import { categories, classNames, coaches, positions as library, today } from "@/data/mock";
import type { Lesson, LessonVideo, Position, PositionCategory } from "@/data/types";
import { newId, saveLesson } from "@/lib/localStore";
import { youTubeId, youTubeThumb } from "@/lib/youtube";

const field =
  "w-full rounded-xl border border-line bg-surface px-4 py-3 text-[15px] text-paper placeholder:text-muted focus:border-graphite focus:outline-none";
const label = "mb-1.5 block text-[12px] font-medium text-muted";


function lines(s: string) {
  return s
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
}

export function LessonForm({
  initial,
  onDone,
  onCancel,
}: {
  initial?: Lesson;
  onDone: (lesson: Lesson) => void;
  onCancel: () => void;
}) {
  const [date, setDate] = useState(initial?.date ?? today);
  const [time, setTime] = useState(initial?.time ?? "19:00");
  const [className, setClassName] = useState(initial?.className ?? classNames[0]);
  const [coach, setCoach] = useState(initial?.coach ?? coaches[0]);
  const [theme, setTheme] = useState(initial?.theme ?? "");
  const [summary, setSummary] = useState(initial?.summary ?? "");
  const [positionIds, setPositionIds] = useState<string[]>(initial?.positionIds ?? []);
  const [custom, setCustom] = useState<Position[]>(initial?.customPositions ?? []);
  const [videos, setVideos] = useState<LessonVideo[]>(initial?.videos ?? []);
  const [link, setLink] = useState("");
  const [linkError, setLinkError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [newPos, setNewPos] = useState({ name: "", category: "Guarda" as PositionCategory, steps: "", mistakes: "" });
  const [error, setError] = useState<string | null>(null);

  const allPositions = useMemo(() => [...library, ...custom], [custom]);
  const byId = useMemo(() => Object.fromEntries(allPositions.map((p) => [p.id, p])), [allPositions]);
  const suggestions = search.trim()
    ? allPositions
        .filter((p) => !positionIds.includes(p.id) && p.name.toLowerCase().includes(search.trim().toLowerCase()))
        .slice(0, 6)
    : [];

  function addPosition(id: string) {
    setPositionIds((ids) => (ids.includes(id) ? ids : [...ids, id]));
    setSearch("");
  }

  function createPosition() {
    if (!newPos.name.trim()) return;
    const p: Position = {
      id: newId("pos"),
      name: newPos.name.trim(),
      category: newPos.category,
      steps: lines(newPos.steps),
      commonMistakes: lines(newPos.mistakes),
    };
    setCustom((c) => [...c, p]);
    addPosition(p.id);
    setNewPos({ name: "", category: newPos.category, steps: "", mistakes: "" });
    setShowNew(false);
  }

  function addVideo() {
    const id = youTubeId(link);
    if (!id) return setLinkError("Link não reconhecido. Copie o link de compartilhamento do vídeo no YouTube.");
    setVideos((v) => [...v, { id: newId("v"), title: theme.trim() || "Vídeo da aula", src: `https://youtu.be/${id}` }]);
    setLink("");
    setLinkError(null);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!theme.trim()) return setError("Informe o tema da aula.");
    if (link.trim()) return setError("Toque em \"Adicionar\" para incluir o link do vídeo, ou apague o campo.");
    setError(null);
    const lesson: Lesson = {
      id: initial?.id ?? newId("l"),
      date,
      time,
      className,
      coach,
      theme: theme.trim(),
      summary: summary.trim(),
      positionIds,
      customPositions: custom.filter((p) => positionIds.includes(p.id)),
      videos: videos.map((v) => ({ ...v, title: v.title.trim() || "Vídeo da aula", positionId: v.positionId || undefined })),
      local: true,
    };
    saveLesson(lesson);
    onDone(lesson);
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={label} htmlFor="f-date">Data</label>
          <input id="f-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className={field} required />
        </div>
        <div>
          <label className={label} htmlFor="f-time">Horário</label>
          <input id="f-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} className={field} required />
        </div>
        <div>
          <label className={label} htmlFor="f-class">Turma</label>
          <select id="f-class" value={className} onChange={(e) => setClassName(e.target.value)} className={field}>
            {classNames.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={label} htmlFor="f-coach">Professor</label>
          <select id="f-coach" value={coach} onChange={(e) => setCoach(e.target.value)} className={field}>
            {coaches.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className={label} htmlFor="f-theme">Tema da aula</label>
        <input id="f-theme" value={theme} onChange={(e) => setTheme(e.target.value)} placeholder="Ex.: Passagem toreando" className={field} />
      </div>

      <div>
        <label className={label} htmlFor="f-summary">O que foi ensinado</label>
        <textarea
          id="f-summary"
          rows={4}
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          placeholder="Explique a lógica da aula em poucas linhas."
          className={`${field} resize-y leading-relaxed`}
        />
      </div>

      {/* Posições */}
      <div>
        <p className={label}>Posições</p>
        {positionIds.length > 0 && (
          <ul className="mb-3 flex flex-wrap gap-2">
            {positionIds.map((id) => (
              <li key={id} className="flex items-center gap-1.5 rounded-full bg-paper py-1 pl-3 pr-1.5 text-[13px] text-ink">
                {byId[id]?.name ?? id}
                <button
                  type="button"
                  onClick={() => setPositionIds((ids) => ids.filter((x) => x !== id))}
                  aria-label={`Remover ${byId[id]?.name}`}
                  className="flex h-5 w-5 items-center justify-center rounded-full hover:bg-ink/10"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar na biblioteca do Método Raiz"
          className={field}
        />
        {suggestions.length > 0 && (
          <ul className="mt-2 divide-y divide-line rounded-xl border border-line">
            {suggestions.map((p) => (
              <li key={p.id}>
                <button type="button" onClick={() => addPosition(p.id)} className="flex w-full justify-between px-4 py-3 text-left text-[14px]">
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
              placeholder={"Passo a passo, um por linha"}
              className={`${field} resize-y`}
            />
            <textarea
              rows={2}
              value={newPos.mistakes}
              onChange={(e) => setNewPos({ ...newPos, mistakes: e.target.value })}
              placeholder={"Erros comuns, um por linha (opcional)"}
              className={`${field} resize-y`}
            />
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
            {videos.map((v) => (
              <li key={v.id} className="flex gap-3 rounded-2xl border border-line p-3">
                <div className="h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-graphite">
                  {v.src && youTubeId(v.src) && (
                    <img src={youTubeThumb(youTubeId(v.src)!)} alt="" className="h-full w-full object-cover" />
                  )}
                </div>
                <div className="min-w-0 flex-1 space-y-2">
                  <input
                    value={v.title}
                    onChange={(e) => setVideos((list) => list.map((x) => (x.id === v.id ? { ...x, title: e.target.value } : x)))}
                    className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-[14px] focus:border-graphite focus:outline-none"
                    aria-label="Título do vídeo"
                  />
                  <div className="flex items-center gap-2">
                    <select
                      value={v.positionId ?? ""}
                      onChange={(e) => setVideos((list) => list.map((x) => (x.id === v.id ? { ...x, positionId: e.target.value } : x)))}
                      className="min-w-0 flex-1 rounded-lg border border-line bg-surface px-2 py-1.5 text-[12px] text-stone focus:outline-none"
                      aria-label="Posição do vídeo"
                    >
                      <option value="">Aula inteira</option>
                      {positionIds.map((id) => (
                        <option key={id} value={id}>
                          {byId[id]?.name}
                        </option>
                      ))}
                    </select>
                    <button type="button" onClick={() => setVideos((list) => list.filter((x) => x.id !== v.id))} className="shrink-0 text-[12px] text-muted underline underline-offset-4">
                      Remover
                    </button>
                  </div>
                </div>
              </li>
            ))}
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
        {linkError && <p className="mt-2 text-[13px] text-[#C38E55]">{linkError}</p>}
        <details className="mt-3 rounded-xl border border-line px-4 py-3 text-[13px] leading-relaxed text-muted">
          <summary className="cursor-pointer text-stone">Como subir o vídeo</summary>
          <ol className="mt-2 list-decimal space-y-1 pl-4">
            <li>No app do YouTube, toque em + e escolha o vídeo da galeria.</li>
            <li>Em visibilidade, marque <span className="text-stone">Não listado</span>. Só quem tem o link assiste.</li>
            <li>Depois de publicar, toque em Compartilhar, copie o link e cole aqui.</li>
          </ol>
        </details>
      </div>

      {error && <p className="text-[14px] text-[#C38E55]">{error}</p>}

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          className="flex-1 rounded-xl bg-accent px-4 py-3.5 text-[15px] font-medium text-ink disabled:opacity-60"
        >
          {initial ? "Salvar alterações" : "Publicar aula"}
        </button>
        <button type="button" onClick={onCancel} className="rounded-xl border border-line px-4 py-3.5 text-[15px] text-stone">
          Cancelar
        </button>
      </div>
    </form>
  );
}
