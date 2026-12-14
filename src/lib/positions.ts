import { positions } from "@/data/mock";
import type { Lesson, Position } from "@/data/types";

export const positionsById: Record<string, Position> = Object.fromEntries(positions.map((p) => [p.id, p]));

/** Posições de uma aula: as da biblioteca + as criadas na própria aula. */
export function lessonPositions(lesson: Lesson): Position[] {
  const custom = lesson.customPositions ?? [];
  const customById = Object.fromEntries(custom.map((p) => [p.id, p]));
  return lesson.positionIds.map((id) => positionsById[id] ?? customById[id]).filter(Boolean);
}

/** Biblioteca completa: Método Raiz + posições criadas em aulas registradas no aparelho. */
export function allPositions(lessons: Lesson[]): Position[] {
  const extra = lessons.flatMap((l) => l.customPositions ?? []).filter((p) => !positionsById[p.id]);
  return [...positions, ...extra];
}

export function lessonHref(id: string) {
  return `/aulas/ver?id=${encodeURIComponent(id)}`;
}
