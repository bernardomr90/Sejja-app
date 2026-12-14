"use client";

import Link from "next/link";
import { Card } from "./Card";
import { ErrorBox } from "./States";
import type { IsoDate } from "@/data/types";
import { relativeDay } from "@/lib/dates";
import { useLessonEntries } from "@/lib/data";
import { lessonHref } from "@/lib/positions";

export function LatestLesson({ today }: { today: IsoDate }) {
  const { entries, isPending, error, refetch } = useLessonEntries();
  if (isPending) return <div className="h-[260px] rounded-2xl bg-surface" aria-hidden />;
  if (error) return <ErrorBox error={error} retry={() => refetch()} />;

  const latest = entries.find((e) => e.session.date <= today) ?? entries[0];
  if (!latest) {
    return (
      <Card tone="light" padding="p-6">
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-graphite/70">Diário de aulas</p>
        <h2 className="mt-5 text-[24px] font-semibold leading-[1.15] tracking-[-0.02em]">Nenhuma aula registrada ainda.</h2>
        <p className="mt-3 text-[15px] leading-relaxed text-graphite/70">
          Depois de cada aula, o professor registra aqui o tema, as posições e o vídeo.
        </p>
      </Card>
    );
  }

  const { lesson, session } = latest;
  return (
    <Card tone="light" padding="p-6">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-graphite/70">Última aula</p>
        <span className="rounded-full bg-ink px-2.5 py-1 text-[11px] font-medium text-paper">
          {relativeDay(session.date, today)}
        </span>
      </div>
      <h2 className="mt-5 text-[28px] font-semibold leading-[1.1] tracking-[-0.02em]">{lesson.theme}</h2>
      <p className="mt-2 text-sm text-graphite/70">
        {session.className} · Prof. {lesson.coach}
      </p>
      {lesson.positions.length > 0 && (
        <ol className="mt-5 space-y-2 border-t border-ink/10 pt-4">
          {lesson.positions.map((p, i) => (
            <li key={p.id} className="flex gap-3 text-[15px]">
              <span className="tabular-nums text-graphite/50">{String(i + 1).padStart(2, "0")}</span>
              {p.name}
            </li>
          ))}
        </ol>
      )}
      <Link
        href={lessonHref(lesson.id, session.id)}
        className="mt-6 flex items-center justify-between rounded-xl bg-ink px-4 py-3.5 text-[14px] font-medium text-paper"
      >
        Ver o que foi ensinado
        <span aria-hidden>→</span>
      </Link>
    </Card>
  );
}
