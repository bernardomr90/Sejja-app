"use client";

import Link from "next/link";
import { Card } from "./Card";
import { today } from "@/data/mock";
import { relativeDay } from "@/lib/dates";
import { useLessons } from "@/lib/localStore";
import { lessonHref, lessonPositions } from "@/lib/positions";

export function LatestLesson() {
  const lessons = useLessons();
  const latest = lessons.find((l) => l.date <= today) ?? lessons[0];
  if (!latest) return null;
  const pos = lessonPositions(latest);

  return (
    <Card tone="light" padding="p-6">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-graphite/70">Última aula</p>
        <span className="rounded-full bg-ink px-2.5 py-1 text-[11px] font-medium text-paper">
          {relativeDay(latest.date, today)}
        </span>
      </div>
      <h2 className="mt-5 text-[28px] font-semibold leading-[1.1] tracking-[-0.02em]">{latest.theme}</h2>
      <p className="mt-2 text-sm text-graphite/70">
        {latest.className} · Prof. {latest.coach}
      </p>
      {pos.length > 0 && (
        <ol className="mt-5 space-y-2 border-t border-ink/10 pt-4">
          {pos.map((p, i) => (
            <li key={p.id} className="flex gap-3 text-[15px]">
              <span className="tabular-nums text-graphite/50">{String(i + 1).padStart(2, "0")}</span>
              {p.name}
            </li>
          ))}
        </ol>
      )}
      <Link
        href={lessonHref(latest.id)}
        className="mt-6 flex items-center justify-between rounded-xl bg-ink px-4 py-3.5 text-[14px] font-medium text-paper"
      >
        Ver o que foi ensinado
        <span aria-hidden>→</span>
      </Link>
    </Card>
  );
}
