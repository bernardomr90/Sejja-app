import { programBlocks, programReleaseTime, programStart } from "@/data/program";
import type { IsoDate, ProgramWeek } from "@/data/types";
import { addDays, parseIso, weekStart } from "./dates";

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
export const CYCLE_WEEKS = 16;

const weeks: ProgramWeek[] = programBlocks.flatMap((b) => b.weeks);
const blockOf = new Map(programBlocks.flatMap((b) => b.weeks.map((w) => [w.n, b.title] as const)));

export interface DatedWeek {
  /** Ciclo: 0 = o que começou em programStart; negativo = anteriores. */
  cycle: number;
  n: number;
  week: ProgramWeek;
  block: string;
  /** Segunda-feira. */
  start: IsoDate;
  /** Sábado. */
  end: IsoDate;
}

function dated(index: number): DatedWeek {
  const cycle = Math.floor(index / CYCLE_WEEKS);
  const n = index - cycle * CYCLE_WEEKS + 1;
  const start = addDays(programStart, index * 7);
  return { cycle, n, week: weeks[n - 1], block: blockOf.get(n) ?? "", start, end: addDays(start, 5) };
}

/** Semana do programa em que cai a data (qualquer data, passada ou futura). */
export function programWeekOf(date: IsoDate): DatedWeek {
  const index = Math.round((parseIso(weekStart(date)).getTime() - parseIso(programStart).getTime()) / WEEK_MS);
  return dated(index);
}

/** As 16 semanas de um ciclo, com as datas. */
export function cycleWeeks(cycle: number): DatedWeek[] {
  return Array.from({ length: CYCLE_WEEKS }, (_, i) => dated(cycle * CYCLE_WEEKS + i));
}

/**
 * Quando a semana n abre para os alunos: na primeira vez que acontece (ciclo 0), segunda-feira
 * às programReleaseTime, horário do Rio. Depois de aberta, fica aberta.
 * Precisa bater com program_week_open em supabase/schema.sql.
 */
export function releaseOf(n: number): { date: IsoDate; time: string } {
  return { date: addDays(programStart, (n - 1) * 7), time: programReleaseTime };
}

export function isReleased(n: number, now: { date: IsoDate; time: string }): boolean {
  const r = releaseOf(n);
  return now.date > r.date || (now.date === r.date && now.time >= r.time);
}
