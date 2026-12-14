// Utilitários de data. Datas "AAAA-MM-DD" são tratadas em UTC para não haver desvio de fuso;
// "hoje" é sempre o dia no Rio de Janeiro (America/Sao_Paulo).

import { useSyncExternalStore } from "react";
import type { IsoDate } from "@/data/types";

const DAY = 86_400_000;
const TZ = "America/Sao_Paulo";

export function parseIso(iso: IsoDate): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function toIso(date: Date): IsoDate {
  return date.toISOString().slice(0, 10);
}

export function addDays(iso: IsoDate, days: number): IsoDate {
  return toIso(new Date(parseIso(iso).getTime() + days * DAY));
}

/** Data e hora atuais no Rio: { date: "2026-12-14", time: "19:05" }. */
export function nowInRio(now = new Date()): { date: IsoDate; time: string } {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: TZ,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(now)
      .map((p) => [p.type, p.value]),
  );
  return { date: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}` };
}

/** Hoje no Rio. Vazio na renderização do servidor (as páginas são estáticas). */
export function useToday(): IsoDate {
  return useSyncExternalStore(
    () => () => {},
    () => nowInRio().date,
    () => "",
  );
}

/** Segunda-feira da semana da data. */
export function weekStart(iso: IsoDate): IsoDate {
  const date = parseIso(iso);
  const dow = (date.getUTCDay() + 6) % 7; // 0 = segunda
  return toIso(new Date(date.getTime() - dow * DAY));
}

/** 0 = domingo, 1 = segunda ... 6 = sábado. */
export function weekday(iso: IsoDate): number {
  return parseIso(iso).getUTCDay();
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

/** "12/12" */
export function formatShortDate(iso: IsoDate): string {
  return fmt({ day: "2-digit", month: "2-digit" }).format(parseIso(iso));
}

/** "Dezembro de 2026" */
export function formatMonth(iso: IsoDate): string {
  return cap(fmt({ month: "long", year: "numeric" }).format(parseIso(iso)));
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
  const end = addDays(startIso, 6);
  return `${formatDayMonth(startIso)} a ${formatDayMonth(end)}`;
}

/** Número da semana desde uma segunda-feira fixa (para rodízios semanais). */
export function weekNumber(iso: IsoDate): number {
  return Math.floor((parseIso(weekStart(iso)).getTime() - parseIso("2024-01-01").getTime()) / (7 * DAY));
}
