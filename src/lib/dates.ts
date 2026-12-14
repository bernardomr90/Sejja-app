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
export function weekStart(iso: IsoDate): IsoDate {
  const date = parseIso(iso);
  const dow = (date.getUTCDay() + 6) % 7; // 0 = segunda
  return toIso(new Date(date.getTime() - dow * DAY));
}

const fmt = (opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC", ...opts });

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function formatWeekday(iso: IsoDate): string {
  return cap(fmt({ weekday: "long" }).format(parseIso(iso)));
}

export function formatDayMonth(iso: IsoDate): string {
  return fmt({ day: "numeric", month: "long" }).format(parseIso(iso));
}

/** "Sábado, 12 de dezembro" */
export function formatLongDate(iso: IsoDate): string {
  return `${formatWeekday(iso)}, ${formatDayMonth(iso)}`;
}

export function formatShortDate(iso: IsoDate): string {
  return fmt({ day: "2-digit", month: "2-digit" }).format(parseIso(iso));
}

/** "Hoje", "Amanhã", "Ontem" ou o dia da semana. */
export function relativeDay(iso: IsoDate, todayIso: IsoDate): string {
  const diff = Math.round((parseIso(iso).getTime() - parseIso(todayIso).getTime()) / DAY);
  if (diff === 0) return "Hoje";
  if (diff === 1) return "Amanhã";
  if (diff === -1) return "Ontem";
  return formatWeekday(iso);
}

/** Rótulo de uma semana: "Esta semana", "Semana passada" ou "30 de novembro a 6 de dezembro". */
export function weekLabel(startIso: IsoDate, todayIso: IsoDate): string {
  const current = weekStart(todayIso);
  if (startIso === current) return "Esta semana";
  const diffWeeks = Math.round((parseIso(current).getTime() - parseIso(startIso).getTime()) / (7 * DAY));
  if (diffWeeks === 1) return "Semana passada";
  const end = toIso(new Date(parseIso(startIso).getTime() + 6 * DAY));
  return `${formatDayMonth(startIso)} a ${formatDayMonth(end)}`;
}
