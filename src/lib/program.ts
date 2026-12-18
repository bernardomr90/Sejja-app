import { programBlocks, programReleaseTime, programStart, programStartCycle } from "@/data/program";
import type { IsoDate, ProgramWeek } from "@/data/types";
import { addDays, parseIso, weekStart } from "./dates";

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
export const CYCLE_WEEKS = 16;

const weeks: ProgramWeek[] = programBlocks.flatMap((b) => b.weeks);
const blockOf = new Map(programBlocks.flatMap((b) => b.weeks.map((w) => [w.n, b.title] as const)));

export interface DatedWeek {
  /** Número do ciclo (o que começou em programStart é o programStartCycle). */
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
  const k = Math.floor(index / CYCLE_WEEKS);
  const n = index - k * CYCLE_WEEKS + 1;
  const cycle = k + programStartCycle;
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
  return Array.from({ length: CYCLE_WEEKS }, (_, i) => dated((cycle - programStartCycle) * CYCLE_WEEKS + i));
}

/**
 * Quando a semana n de um ciclo abre para os alunos: na segunda-feira dela, às
 * programReleaseTime, horário do Rio. Depois de aberta, fica aberta (ciclos concluídos
 * continuam disponíveis para consulta).
 * Precisa bater com program_week_open em supabase/schema.sql.
 */
export function releaseOf(cycle: number, n: number): { date: IsoDate; time: string } {
  return { date: dated((cycle - programStartCycle) * CYCLE_WEEKS + n - 1).start, time: programReleaseTime };
}

export function isReleased(cycle: number, n: number, now: { date: IsoDate; time: string }): boolean {
  const r = releaseOf(cycle, n);
  return now.date > r.date || (now.date === r.date && now.time >= r.time);
}

export type CycleStatus = "concluído" | "em curso" | "próximo";

export function cycleStatus(cycle: number, today: IsoDate): CycleStatus {
  const weeks = cycleWeeks(cycle);
  // Concluído quando começa o ciclo seguinte.
  if (today >= addDays(weeks[0].start, CYCLE_WEEKS * 7)) return "concluído";
  if (today < weeks[0].start) return "próximo";
  return "em curso";
}

/** Chave do conteúdo de uma semana de um ciclo: "3-8". */
export const contentKey = (cycle: number, n: number) => `${cycle}-${n}`;
