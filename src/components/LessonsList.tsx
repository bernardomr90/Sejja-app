"use client";

import { useMemo, useState } from "react";
import { LessonCard } from "./LessonCard";
import { classNames, today } from "@/data/mock";
import { weekLabel, weekStart } from "@/lib/dates";
import { useLessons, useNotes } from "@/lib/localStore";
import { lessonPositions } from "@/lib/positions";

const norm = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

export function LessonsList() {
  const lessons = useLessons();
  const notes = useNotes();
  const [turma, setTurma] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const groups = useMemo(() => {
    const q = norm(query.trim());
    const filtered = lessons.filter((l) => {
      if (turma && l.className !== turma) return false;
      if (!q) return true;
      const haystack = [l.theme, l.summary, l.coach, ...lessonPositions(l).map((p) => p.name)].join(" ");
      return norm(haystack).includes(q);
    });
    const map = new Map<string, typeof filtered>();
    for (const l of filtered) {
      const key = weekStart(l.date);
      map.set(key, [...(map.get(key) ?? []), l]);
    }
    return [...map.entries()];
  }, [lessons, turma, query]);

  const turmas = classNames.filter((c) => lessons.some((l) => l.className === c));

  return (
    <>
      <label className="relative block">
        <span className="sr-only">Buscar</span>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar posição ou tema"
          className="w-full rounded-xl border border-line bg-surface px-4 py-3 text-[15px] text-paper placeholder:text-muted focus:border-graphite focus:outline-none"
        />
      </label>

      <div className="-mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
        {[null, ...turmas].map((t) => {
          const active = turma === t;
          return (
            <button
              key={t ?? "todas"}
              type="button"
              onClick={() => setTurma(t)}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-[13px] transition-colors ${
                active ? "border-paper bg-paper text-ink" : "border-line text-stone hover:border-graphite"
              }`}
            >
              {t ? t.replace("SEJJA ", "") : "Todas"}
            </button>
          );
        })}
      </div>

      {groups.length === 0 && (
        <p className="mt-10 text-center text-[14px] text-muted">Nenhuma aula encontrada.</p>
      )}

      {groups.map(([week, items]) => (
        <section key={week} className="mt-8">
          <h2 className="eyebrow mb-3">{weekLabel(week, today)}</h2>
          <div className="space-y-3">
            {items.map((l) => (
              <LessonCard key={l.id} lesson={l} hasNote={!!notes[l.id]} />
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
