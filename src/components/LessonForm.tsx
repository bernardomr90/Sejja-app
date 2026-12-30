"use client";

import { useState } from "react";
import { useSession } from "./AuthProvider";
import { ContentEditor, contentDraft, contentFrom, type ContentState } from "./ContentEditor";
import { FormError } from "./States";
import { classNames, coaches } from "@/data/config";
import type { Lesson } from "@/data/types";
import { addDays, nowInRio, parseIso, weekStart } from "@/lib/dates";
import { saveLesson, type LessonDraft } from "@/lib/data";
import { inProgram, programWeekOf, weekRangeLabel, weeksForPicker, weeksMatching, type DatedWeek } from "@/lib/program";
import { slotsOn } from "@/lib/schedule";

const field =
  "w-full rounded-xl border border-line bg-surface px-4 py-3 text-[15px] text-paper placeholder:text-muted focus:border-graphite focus:outline-none";
const small =
  "min-w-0 rounded-lg border border-line bg-surface px-2.5 py-2.5 text-[14px] text-paper focus:border-graphite focus:outline-none";
const label = "mb-1.5 block text-[12px] font-medium text-muted";

let seq = 0;
const key = () => `k${++seq}`;

type SessionRow = { key: string; date: string; time: string; className: string; custom: boolean };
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

/** Professor da turma pela grade; se forem dois, o usuário, quando for um deles. */
function coachOf(row: SessionRow | undefined, userName: string | undefined): string | undefined {
  if (!row || row.custom) return undefined;
  const list = slotsOn(row.date).find((g) => g.time === row.time && g.name === row.className)?.coaches ?? [];
  return list.find((c) => userName && firstName(c) === firstName(userName)) ?? list[0];
}

const DAY = 24 * 60 * 60 * 1000;
const pad = (n: number) => String(n).padStart(2, "0");
const weekTag = (w: DatedWeek) => `Semana ${pad(w.n)} · ${w.week.theme}`;

const firstName = (name: string) => name.trim().split(/\s+/)[0].toLowerCase();

function rowsFrom(lesson: Lesson, shiftDays: number): SessionRow[] {
  return [...lesson.sessions]
    .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time))
    .map((s) => {
      const date = addDays(s.date, shiftDays);
      const inGrid = slotsOn(date).some((g) => g.time === s.time && g.name === s.className);
      return { key: key(), date, time: s.time, className: s.className, custom: !inGrid };
    });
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
  const today = nowInRio().date;
  const editing = !!initial && !duplicate;

  const [sessions, setSessions] = useState<SessionRow[]>(() =>
    initial ? rowsFrom(initial, duplicate ? 7 : 0) : [suggestedRow(today)],
  );
  // Professor: o da turma na grade; senão, o próprio usuário, se estiver na lista.
  const mineCoach = coaches.find((c) => user && firstName(c) === firstName(user.name));
  const [coach, setCoach] = useState(() => initial?.coach ?? coachOf(sessions[0], user?.name) ?? mineCoach ?? coaches[0]);
  // Enquanto o professor não escolher à mão, acompanha a primeira turma marcada.
  const [coachTouched, setCoachTouched] = useState(!!initial);
  const [theme, setTheme] = useState(initial?.theme ?? "");
  // Semana do programa de 16 semanas, pela data da primeira turma marcada.
  const firstDate = sessions.map((x) => x.date).filter(Boolean).sort()[0];
  const programWeek = firstDate && inProgram(firstDate) ? programWeekOf(firstDate) : null;
  const pickerWeeks = weeksForPicker(today);
  const cycles = [...new Set(pickerWeeks.map((w) => w.cycle))];
  const matches = weeksMatching(theme, programWeek?.cycle ?? programWeekOf(today).cycle).filter(
    (w) => w.start !== programWeek?.start,
  );
  const [summary, setSummary] = useState(initial?.summary ?? "");
  const [content, setContent] = useState<ContentState>(() => contentFrom(initial?.positions, initial?.videos));
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function updateRow(k: string, patch: Partial<SessionRow>) {
    const rows = sessions.map((r) => (r.key === k ? { ...r, ...patch } : r));
    setSessions(rows);
    if (!coachTouched && rows[0]?.key === k) {
      const c = coachOf(rows[0], user?.name);
      if (c) setCoach(c);
    }
  }

  function addRow() {
    const last = sessions[sessions.length - 1];
    setSessions((rows) => [...rows, suggestedRow(last ? addDays(last.date, 1) : today)]);
  }

  /** Leva todas as datas para a semana que começa em start, no mesmo dia da semana. */
  function moveToWeek(start: string) {
    const base = firstDate ? weekStart(firstDate) : weekStart(today);
    const delta = Math.round((parseIso(start).getTime() - parseIso(base).getTime()) / DAY);
    if (delta === 0) return;
    const rows = sessions.map((r) => {
      const date = addDays(r.date, delta);
      const fits = slotsOn(date).some((g) => g.time === r.time && g.name === r.className);
      return fits || r.custom ? { ...r, date } : { ...suggestedRow(date), key: r.key };
    });
    setSessions(rows);
    if (!coachTouched) {
      const c = coachOf(rows[0], user?.name);
      if (c) setCoach(c);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!theme.trim()) return setError("Informe o tema da aula.");
    if (sessions.length === 0) return setError("Informe ao menos um dia e turma.");
    if (sessions.some((s) => !s.date || !/^\d{2}:\d{2}$/.test(s.time))) return setError("Confira a data e o horário de cada turma.");
    if (content.link.trim()) return setError('Toque em "Adicionar" para incluir o link do vídeo, ou apague o campo.');
    setError(null);
    setBusy(true);
    const draft: LessonDraft = {
      id: editing ? initial.id : undefined,
      theme: theme.trim(),
      summary: summary.trim(),
      coach,
      sessions: sessions.map(({ date, time, className }) => ({ date, time, className })),
      ...contentDraft(content, "Vídeo da aula"),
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
        <label className={label} htmlFor="f-week">
          Semana do programa
        </label>
        <select
          id="f-week"
          value={programWeek ? programWeek.start : ""}
          onChange={(e) => e.target.value && moveToWeek(e.target.value)}
          className={`${field} mb-4`}
        >
          {!programWeek && <option value="">Fora do programa</option>}
          {cycles.map((c) => (
            <optgroup key={c} label={`Ciclo ${c}`}>
              {pickerWeeks
                .filter((w) => w.cycle === c)
                .map((w) => (
                  <option key={w.start} value={w.start}>
                    {weekTag(w)} · {weekRangeLabel(w)}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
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
                <p className={`mt-2 px-1 text-[12px] ${inProgram(row.date) ? "text-accent" : "text-muted"}`}>
                  {inProgram(row.date) ? weekTag(programWeekOf(row.date)) : "Fora do programa (antes do Ciclo 1)"}
                </p>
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
          <select
            id="f-coach"
            value={coach}
            onChange={(e) => {
              setCoach(e.target.value);
              setCoachTouched(true);
            }}
            className={field}
          >
            {/* Aula antiga com um nome fora da lista: continua aparecendo. */}
            {!coaches.includes(coach) && <option>{coach}</option>}
            {coaches.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      {matches.length > 0 && (
        <div className="-mt-3 space-y-1">
          {matches.map((w) => (
            <p key={w.start} className="text-[12px] leading-relaxed text-muted">
              {w.week.theme} é a semana {pad(w.n)} ({weekRangeLabel(w)}).
              <button type="button" onClick={() => moveToWeek(w.start)} className="ml-1 text-accent">
                Ir para essa semana
              </button>
            </p>
          ))}
        </div>
      )}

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

      <ContentEditor
        value={content}
        onChange={setContent}
        videoTitle={theme.trim() || "Vídeo da aula"}
        newPositionNote="A posição entra na biblioteca do Método SEJJA ao publicar a aula."
      />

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
