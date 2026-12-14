import Link from "next/link";
import type { LessonEntry } from "@/data/types";
import { formatLongDate } from "@/lib/dates";
import { lessonHref } from "@/lib/positions";

export function LessonCard({ entry, hasNote = false }: { entry: LessonEntry; hasNote?: boolean }) {
  const { lesson, session } = entry;
  return (
    <Link
      href={lessonHref(lesson.id, session.id)}
      className="block rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-graphite"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-[12px] text-muted">
          {formatLongDate(session.date)} · {session.time}
        </p>
        <span className="flex items-center gap-2">
          {lesson.videos.length > 0 && (
            <span className="rounded-full border border-graphite px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-stone">
              Vídeo
            </span>
          )}
          {hasNote && <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-label="Tem anotação" />}
        </span>
      </div>
      <h3 className="mt-2 text-[17px] font-medium leading-snug">{lesson.theme}</h3>
      <p className="mt-1 text-[13px] text-muted">
        {session.className} · Prof. {lesson.coach}
      </p>
      {lesson.positions.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-1.5">
          {lesson.positions.map((p) => (
            <li key={p.id} className="rounded-full bg-graphite/60 px-2.5 py-1 text-[12px] text-stone">
              {p.name}
            </li>
          ))}
        </ul>
      )}
    </Link>
  );
}
