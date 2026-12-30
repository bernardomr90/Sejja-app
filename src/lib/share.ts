import type { Lesson, LessonSession } from "@/data/types";
import { formatShortDate, formatWeekday } from "./dates";
import { lessonHref } from "./positions";

/** Mensagem pronta para o grupo da turma no WhatsApp. */
export function lessonMessage(lesson: Lesson, session: LessonSession, origin: string): string {
  const day = `${formatWeekday(session.date).toLowerCase()}, ${formatShortDate(session.date)}`;
  const lines = [`Aula de ${day} · ${session.className}`, `Tema: ${lesson.theme}`];
  if (lesson.positions.length) lines.push(`Posições: ${lesson.positions.map((p) => p.name).join(", ")}`);
  lines.push("", `Veja o que foi ensinado${lesson.videos.length ? " e o vídeo" : ""} no app: abra pelo ícone SEJJA na tela de início, em Aulas.`);
  lines.push("", "Ainda não instalou? Acesse:", `${origin}${lessonHref(lesson.id, session.id)}`);
  return lines.join("\n");
}

/** Abre o WhatsApp com a mensagem; o professor escolhe o grupo. */
export function whatsappHref(text: string) {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
