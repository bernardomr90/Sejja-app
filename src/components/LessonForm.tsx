"use client";

import { useState } from "react";
import { useSession } from "./AuthProvider";
import { FormError } from "./States";
import { categories, classNames, coaches } from "@/data/config";
import type { Lesson, PositionCategory } from "@/data/types";
import { addDays, nowInRio } from "@/lib/dates";
import { saveLesson, usePositions, type LessonDraft } from "@/lib/data";
import { programWeekOf } from "@/lib/program";
import { slotsOn } from "@/lib/schedule";
import { youTubeId, youTubeThumb } from "@/lib/youtube";

const field =
  "w-full rounded-xl border border-line bg-surface px-4 py-3 text-[15px] text-paper placeholder:text-muted focus:border-graphite focus:outline-none";
const small =
  "min-w-0 rounded-lg border border-line bg-surface px-2.5 py-2.5 text-[14px] text-paper focus:border-graphite focus:outline-none";
const label = "mb-1.5 block text-[12px] font-medium text-muted";

const lines = (s: string) =>
  s
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

let seq = 0;
const key = () => `k${++seq}`;

type SessionRow = { key: string; date: string; time: string; className: string; custom: boolean };
type PositionItem = {
  key: string;
  /** Posição da biblioteca; vazio = posição nova, criada ao publicar. */
  id?: string;
  name: string;
  category: PositionCategory;
  steps: string[];
  commonMistakes: string[];
};
type VideoItem = { key: string; title: string; url: string; positionKey: string };

/** Horário sugerido: a aula da grade que acabou de acontecer (ou a primeira do dia). */
function suggestedRow(date: string): SessionRow {
  const now = nowInRio();
  const slots = slotsOn(date);
  const past = slots.filter((s) => date < now.date || s.time <= now.time);
  const slot = past[past.length - 1] ?? slots[0];
  return slot
    ? { key: key(), date, time: slot.time, className: slot.name, custom: false }
    : { key: key(), date, time: "19:00", className: classNames[0], custom: true };
}

function rowsFrom(lesson: Lesson, shiftDays: number): SessionRow[] {
  return [...lesson.sessions]
    .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time))
    .map((s) => {
      const date = addDays(s.date, shiftDays);
      const inGrid = slotsOn(date).some((g) => g.time === s.time && g.name === s.className);
      return { key: key(), date, time: s.time, className: s.className, custom: !inGrid };
    });
}

function itemsFrom(lesson?: Lesson): { positions: PositionItem[]; videos: VideoItem[] } {
  const positions = (lesson?.positions ?? []).map((p) => ({ key: key(), ...p }));
  const videos = (lesson?.videos ?? []).map((v) => ({
    key: key(),
    title: v.title,
    url: v.src,
    positionKey: positions.find((p) => p.id === v.positionId)?.key ?? "",
  }));
  return { positions, videos };
}

export function LessonForm({
  initial,
  duplicate = false,
  onDone,
  onCancel,
}: {
  initial?: Lesson;
  /** Copia a aula para a semana seguinte (nova aula, mesmas posições). */
  duplicate?: boolean;
  onDone: (lessonId: string) => void;
  onCancel: () => void;
}) {
  const user = useSession();
  const library = usePositions().data ?? [];
  const today = nowInRio().date;
  const editing = !!initial && !duplicate;

  const defaultCoach = coaches.find((c) => user?.name.startsWith(c)) ?? coaches[0];
  const [items] = useState(() => itemsFrom(initial));
  const [sessions, setSessions] = useState<SessionRow[]>(() =>
    initial ? rowsFrom(initial, duplicate ? 7 : 0) : [suggestedRow(today)],
  );
  const [coach, setCoach] = useState(initial?.coach ?? defaultCoach);
  const [theme, setTheme] = useState(initial?.theme ?? "");
  // Semana do programa de 16 semanas, pela data da primeira turma marcada.
  const firstDate = sessions.map((x) => x.date).filter(Boolean).sort()[0];
  const programWeek = firstDate ? programWeekOf(firstDate) : null;
  const [summary, setSummary] = useState(initial?.summary ?? "");
  const [positions, setPositions] = useState<PositionItem[]>(items.positions);
  const [videos, setVideos] = useState<VideoItem[]>(items.videos);
  const [link, setLink] = useState("");
  const [linkError, setLinkError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [newPos, setNewPos] = useState({ name: "", category: "Guarda" as PositionCategory, steps: "", mistakes: "" });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const q = search.trim().toLowerCase();
  const suggestions = q
    ? library.filter((p) => !positions.some((x) => x.id === p.id) && p.name.toLowerCase().includes(q)).slice(0, 6)
    : [];

  function updateRow(k: string, patch: Partial<SessionRow>) {
    setSessions((rows) => rows.map((r) => (r.key === k ? { ...r, ...patch } : r)));
  }

  function addRow() {
    const last = sessions[sessions.length - 1];
    setSessions((rows) => [...rows, suggestedRow(last ? addDays(last.date, 1) : today)]);
  }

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
    setVideos((v) => [...v, { key: key(), title: theme.trim() || "Vídeo da aula", url: `https://youtu.be/${id}`, positionKey: "" }]);
    setLink("");
    setLinkError(null);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!theme.trim()) return setError("Informe o tema da aula.");
    if (sessions.length === 0) return setError("Informe ao menos um dia e turma.");
    if (sessions.some((s) => !s.date || !/^\d{2}:\d{2}$/.test(s.time))) return setError("Confira a data e o horário de cada turma.");
    if (link.trim()) return setError('Toque em "Adicionar" para incluir o link do vídeo, ou apague o campo.');
    setError(null);
    setBusy(true);
    const draft: LessonDraft = {
      id: editing ? initial.id : undefined,
      theme: theme.trim(),
      summary: summary.trim(),
      coach,
      sessions: sessions.map(({ date, time, className }) => ({ date, time, className })),
      positions: positions.map((p) =>
        p.id ? { id: p.id } : { name: p.name, category: p.category, steps: p.steps, commonMistakes: p.commonMistakes },
      ),
      videos: videos.map((v) => {
        const idx = positions.findIndex((p) => p.key === v.positionKey);
        return { title: v.title.trim() || "Vídeo da aula", url: v.url, positionIndex: idx >= 0 ? idx : undefined };
      }),
    };
    try {
      onDone(await saveLesson(draft));
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <div>
        <p className="eyebrow mb-1">{editing ? "Editar aula" : duplicate ? "Duplicar aula" : "Registrar aula"}</p>
        {duplicate && <p className="text-[13px] text-muted">Cópia para a semana seguinte. Confira as datas antes de publicar.</p>}
      </div>

      {/* Dias e turmas */}
      <div>
        <p className={label}>Quando foi dada</p>
        <ul className="space-y-2">
          {sessions.map((row) => {
            const slots = slotsOn(row.date);
            const slotValue = row.custom ? "outro" : `${row.time}|${row.className}`;
            return (
              <li key={row.key} className="rounded-2xl border border-line p-3">
                <div className="grid grid-cols-[1fr_1.35fr_auto] items-center gap-2">
                  <input
                    type="date"
                    value={row.date}
                    onChange={(e) => {
                      const date = e.target.value;
                      if (!date) return;
                      const fits = slotsOn(date).some((g) => g.time === row.time && g.name === row.className);
                      updateRow(row.key, fits || row.custom ? { date } : { ...suggestedRow(date), key: row.key });
                    }}
                    aria-label="Data"
                    className={small}
                    required
                  />
                  <select
                    value={slotValue}
                    onChange={(e) => {
                      if (e.target.value === "outro") return updateRow(row.key, { custom: true });
                      const [time, className] = e.target.value.split("|");
                      updateRow(row.key, { time, className, custom: false });
                    }}
                    aria-label="Turma e horário"
                    className={small}
                  >
                    {slots.map((s) => (
                      <option key={`${s.time}|${s.name}`} value={`${s.time}|${s.name}`}>
                        {s.time} · {s.name.replace("SEJJA ", "")}
                      </option>
                    ))}
                    <option value="outro">Outro horário</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => setSessions((rows) => rows.filter((r) => r.key !== row.key))}
                    disabled={sessions.length === 1}
                    aria-label="Remover dia"
                    className="flex h-9 w-9 items-center justify-center rounded-full text-[18px] text-muted disabled:opacity-30"
                  >
                    ×
                  </button>
                </div>
                {row.custom && (
                  <div className="mt-2 grid grid-cols-[1fr_1.35fr_auto] gap-2">
                    <input
                      type="time"
                      value={row.time}
                      onChange={(e) => updateRow(row.key, { time: e.target.value })}
                      aria-label="Horário"
                      className={small}
                      required
                    />
                    <select
                      value={row.className}
                      onChange={(e) => updateRow(row.key, { className: e.target.value })}
                      aria-label="Turma"
                      className={small}
                    >
                      {classNames.map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                    <span className="w-9" />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        <button type="button" onClick={addRow} className="mt-2 text-[13px] text-stone underline underline-offset-4">
          Adicionar outro dia ou turma
        </button>
        <p className="mt-1 text-[12px] leading-relaxed text-muted">
          Deu o mesmo tema em várias turmas? Registre uma vez só e marque todas aqui.
        </p>
      </div>

      <div className="grid grid-cols-[1.4fr_1fr] gap-3">
        <div>
          <label className={label} htmlFor="f-theme">Tema da aula</label>
          <input id="f-theme" value={theme} onChange={(e) => setTheme(e.target.value)} placeholder="Ex.: Passagem toreando" className={field} />
          {programWeek && (
            <p className="mt-1.5 text-[12px] leading-relaxed text-muted">
              Semana {String(programWeek.n).padStart(2, "0")} do ciclo: {programWeek.week.theme}.
              {!theme.trim() && (
                <button type="button" onClick={() => setTheme(programWeek.week.theme)} className="ml-1 text-accent">
                  Usar como tema
                </button>
              )}
            </p>
          )}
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
            <p className="text-[12px] leading-relaxed text-muted">A posição entra na biblioteca do Método Raiz ao publicar a aula.</p>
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

      {error && <FormError>{error}</FormError>}

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={busy}
          className="flex-1 rounded-xl bg-accent px-4 py-3.5 text-[15px] font-medium text-ink disabled:opacity-60"
        >
          {busy ? "Publicando..." : editing ? "Salvar alterações" : "Publicar aula"}
        </button>
        <button type="button" onClick={onCancel} className="rounded-xl border border-line px-4 py-3.5 text-[15px] text-stone">
          Cancelar
        </button>
      </div>
    </form>
  );
}
