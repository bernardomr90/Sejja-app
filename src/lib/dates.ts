// Utilitários de data. Tudo em UTC para evitar desvio de fuso entre servidor e celular.

import type { IsoDate } from "@/data/types";

const DAY = 86_400_000;

export function parseIso(iso: IsoDate): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function toIso(date: Date): IsoDate {
  return date.toISOString().slice(0, 10);
}

/** Segunda-feira da semana da data. */
export function weekStart(date: Date): Date {
  const dow = (date.getUTCDay() + 6) % 7; // 0 = segunda
  return new Date(date.getTime() - dow * DAY);
}

const fmt = (opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC", ...opts });

export function formatWeekday(iso: IsoDate): string {
  return fmt({ weekday: "long" }).format(parseIso(iso));
}

export function formatDayMonth(iso: IsoDate): string {
  return fmt({ day: "numeric", month: "long" }).format(parseIso(iso));
}

export function formatShortDate(iso: IsoDate): string {
  return fmt({ day: "2-digit", month: "2-digit" }).format(parseIso(iso));
}

export function formatMonthYear(date: Date): string {
  const s = fmt({ month: "long", year: "numeric" }).format(date);
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** "Hoje", "Amanhã" ou o dia da semana. */
export function relativeDay(iso: IsoDate, todayIso: IsoDate): string {
  const diff = Math.round((parseIso(iso).getTime() - parseIso(todayIso).getTime()) / DAY);
  if (diff === 0) return "Hoje";
  if (diff === 1) return "Amanhã";
  const w = formatWeekday(iso);
  return w.charAt(0).toUpperCase() + w.slice(1);
}

/** Quantidade de treinos por semana, das mais antigas para a atual. */
export function weeklyCounts(dates: IsoDate[], todayIso: IsoDate, weeks: number) {
  const current = weekStart(parseIso(todayIso)).getTime();
  const counts = Array.from({ length: weeks }, (_, i) => ({
    start: toIso(new Date(current - (weeks - 1 - i) * 7 * DAY)),
    count: 0,
  }));
  for (const iso of dates) {
    const ws = weekStart(parseIso(iso)).getTime();
    const idx = weeks - 1 - Math.round((current - ws) / (7 * DAY));
    if (idx >= 0 && idx < weeks) counts[idx].count++;
  }
  return counts;
}

/**
 * Semanas seguidas com pelo menos um treino. A semana atual só entra na conta
 * se já tiver treino; se ainda não tiver, a sequência não é considerada quebrada.
 */
export function weekStreak(dates: IsoDate[], todayIso: IsoDate): number {
  const set = new Set(dates.map((d) => weekStart(parseIso(d)).getTime()));
  let cursor = weekStart(parseIso(todayIso)).getTime();
  if (!set.has(cursor)) cursor -= 7 * DAY;
  let streak = 0;
  while (set.has(cursor)) {
    streak++;
    cursor -= 7 * DAY;
  }
  return streak;
}

/** Matriz do mês (semanas começando na segunda). Células fora do mês são null. */
export function monthMatrix(year: number, month: number): (IsoDate | null)[][] {
  const first = new Date(Date.UTC(year, month, 1));
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const offset = (first.getUTCDay() + 6) % 7;
  const cells: (IsoDate | null)[] = Array(offset).fill(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(toIso(new Date(Date.UTC(year, month, d))));
  while (cells.length % 7) cells.push(null);
  const rows: (IsoDate | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));
  return rows;
}
