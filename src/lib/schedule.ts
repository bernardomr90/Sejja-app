import { codePrinciples, schedule } from "@/data/config";
import type { ClassSession, IsoDate, Principle } from "@/data/types";
import { addDays, weekNumber, weekday } from "./dates";

/** Próximos horários da grade a partir de agora (data e hora do Rio). */
export function upcomingClasses(today: IsoDate, nowTime: string, count = 3): ClassSession[] {
  const out: ClassSession[] = [];
  for (let d = 0; d < 8 && out.length < count; d++) {
    const date = addDays(today, d);
    const slots = schedule
      .filter((s) => s.weekday === weekday(date) && (d > 0 || s.time > nowTime))
      .sort((a, b) => a.time.localeCompare(b.time));
    for (const s of slots) {
      if (out.length < count) out.push({ date, time: s.time, end: s.end, name: s.name, coaches: s.coaches });
    }
  }
  return out;
}

/** Horários da grade num dia (para sugerir turma e horário no registro da aula). */
export function slotsOn(date: IsoDate) {
  return schedule.filter((s) => s.weekday === weekday(date)).sort((a, b) => a.time.localeCompare(b.time));
}

/** Princípio do Código SEJJA da semana (rodízio). */
export function principleOfWeek(today: IsoDate): Principle {
  return codePrinciples[weekNumber(today) % codePrinciples.length];
}
