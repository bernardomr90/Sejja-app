import { programBlocks, programFallbackRelease, programLessons, programStart, programStartCycle } from "@/data/program";
import type { IsoDate, ProgramWeek } from "@/data/types";
import { addDays, parseIso, weekStart } from "./dates";
import { slotsOn } from "./schedule";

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

/** A data cai em um ciclo do programa (a partir do Ciclo 1, que começou em programStart). */
export function inProgram(date: IsoDate): boolean {
  return weekStart(date) >= programStart;
}

/** As 16 semanas de um ciclo, com as datas. */
export function cycleWeeks(cycle: number): DatedWeek[] {
  return Array.from({ length: CYCLE_WEEKS }, (_, i) => dated((cycle - programStartCycle) * CYCLE_WEEKS + i));
}

export type AulaNumber = (typeof programLessons)[number]["n"];
export const AULAS: AulaNumber[] = programLessons.map((l) => l.n);

/** Dias (datas) da aula a de uma semana de um ciclo. */
export function lessonDates(cycle: number, week: number, aula: number): IsoDate[] {
  const start = dated((cycle - programStartCycle) * CYCLE_WEEKS + week - 1).start;
  const def = programLessons.find((l) => l.n === aula) ?? programLessons[0];
  return def.days.map((d) => addDays(start, d - 1));
}

/**
 * Quando a aula abre para os alunos: no último dia dela, quando termina o último horário
 * da grade naquele dia (horário do Rio). Depois de aberta, fica aberta.
 * O app grava esse horário em program_lessons.release_at ao salvar a aula.
 */
export function lessonReleaseOf(cycle: number, week: number, aula: number): { date: IsoDate; time: string; iso: string } {
  const dates = lessonDates(cycle, week, aula);
  const date = dates[dates.length - 1];
  const ends = slotsOn(date).map((s) => s.end).sort();
  const time = ends[ends.length - 1] ?? programFallbackRelease;
  return { date, time, iso: `${date}T${time}:00-03:00` };
}

export function isLessonReleased(cycle: number, week: number, aula: number, now = Date.now()): boolean {
  return now >= Date.parse(lessonReleaseOf(cycle, week, aula).iso);
}

export type CycleStatus = "concluído" | "em curso" | "próximo";

export function cycleStatus(cycle: number, today: IsoDate): CycleStatus {
  const weeks = cycleWeeks(cycle);
  // Concluído quando começa o ciclo seguinte.
  if (today >= addDays(weeks[0].start, CYCLE_WEEKS * 7)) return "concluído";
  if (today < weeks[0].start) return "próximo";
  return "em curso";
}

/** Chave de uma aula do programa: ciclo, semana e aula ("3-8-2"). */
export const lessonKey = (cycle: number, week: number, aula: number) => `${cycle}-${week}-${aula}`;

/** Semanas para escolher ao registrar uma aula: do Ciclo 1 até o fim do ciclo seguinte ao de hoje. */
export function weeksForPicker(today: IsoDate): DatedWeek[] {
  const last = inProgram(today) ? programWeekOf(today).cycle + 1 : programStartCycle;
  const out: DatedWeek[] = [];
  for (let c = programStartCycle; c <= last; c++) out.push(...cycleWeeks(c));
  return out;
}

/** "14 a 19/12" ou "30/11 a 5/12". */
export function weekRangeLabel(w: DatedWeek): string {
  const [, sm, sd] = w.start.split("-").map(Number);
  const [, em, ed] = w.end.split("-").map(Number);
  return sm === em ? `${sd} a ${ed}/${em}` : `${sd}/${sm} a ${ed}/${em}`;
}

const plain = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

/** Semanas de um ciclo cujo tema contém o texto digitado (sem acento nem maiúscula). */
export function weeksMatching(text: string, cycle: number): DatedWeek[] {
  const q = plain(text);
  if (q.length < 3) return [];
  return cycleWeeks(cycle).filter((w) => plain(w.week.theme).includes(q) || q.includes(plain(w.week.theme)));
}
