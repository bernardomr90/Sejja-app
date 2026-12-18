import type { Bonus, Lesson, ProgramLesson, Question } from "@/data/types";
import { bonusHref } from "@/components/Bonuses";
import { weekHref } from "@/components/ProgramWeekDetail";
import { lessonHref } from "./positions";

const pad = (n: number) => String(n).padStart(2, "0");

/** De onde veio a dúvida: rótulo ("Diário", "Programa", "Bônus"), nome e link da página. */
export function questionSource(
  q: Question,
  lessons: Lesson[],
  program: Record<string, ProgramLesson>,
  bonuses: Bonus[],
): { kind: string; label: string; href: string } | null {
  if (q.lessonId) {
    const l = lessons.find((x) => x.id === q.lessonId);
    return l ? { kind: "Diário", label: l.theme, href: lessonHref(l.id) } : null;
  }
  if (q.programLessonId) {
    const l = Object.values(program).find((x) => x.id === q.programLessonId);
    if (!l) return null;
    const where = `Ciclo ${l.cycle} · Semana ${pad(l.week)} · Aula ${l.aula}`;
    return { kind: "Programa", label: l.title ? `${where} · ${l.title}` : where, href: `${weekHref(l.cycle, l.week)}#aula-${l.aula}` };
  }
  if (q.bonusId) {
    const b = bonuses.find((x) => x.id === q.bonusId);
    return b ? { kind: "Bônus", label: b.title, href: bonusHref(b.id) } : null;
  }
  return null;
}
