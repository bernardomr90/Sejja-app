"use client";

import { useMemo, useState } from "react";
import { LessonCard } from "./LessonCard";
import { Empty, ErrorBox, Loading } from "./States";
import { classNames } from "@/data/config";
import type { LessonEntry } from "@/data/types";
import { useToday, weekLabel, weekStart } from "@/lib/dates";
import { useLessonEntries, useNotes } from "@/lib/data";
import { inProgram, programWeekOf } from "@/lib/program";

const norm = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

export function LessonsList() {
  const { entries, isPending, error, refetch } = useLessonEntries();
  const notes = useNotes().data ?? {};
  const today = useToday();
  const [turma, setTurma] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const groups = useMemo(() => {
    const q = norm(query.trim());
    const filtered = entries.filter(({ lesson, session }) => {
      if (turma && session.className !== turma) return false;
      if (!q) return true;
      const haystack = [lesson.theme, lesson.summary, lesson.coach, ...lesson.positions.map((p) => p.name)].join(" ");
      return norm(haystack).includes(q);
    });
    const map = new Map<string, LessonEntry[]>();
    for (const e of filtered) {
      const key = weekStart(e.session.date);
      map.set(key, [...(map.get(key) ?? []), e]);
    }
    return [...map.entries()];
  }, [entries, turma, query]);

  if (isPending || !today) return <Loading />;
  if (error) return <ErrorBox error={error} retry={() => refetch()} />;
  if (entries.length === 0)
    return <Empty>Nenhuma aula registrada ainda. Assim que o professor registrar a primeira, ela aparece aqui.</Empty>;

  const turmas = classNames.filter((c) => entries.some((e) => e.session.className === c));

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

      {turmas.length > 1 && (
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
                {t ?? "Todas"}
              </button>
            );
          })}
        </div>
      )}

      {groups.length === 0 && <p className="mt-10 text-center text-[14px] text-muted">Nenhuma aula encontrada.</p>}

      {groups.map(([week, items]) => (
        <section key={week} className="mt-8">
          <h2 className="eyebrow mb-3">
            {weekLabel(week, today)}
            {inProgram(week) && (
              <span className="text-accent">
                {" · "}
                {String(programWeekOf(week).n).padStart(2, "0")} {programWeekOf(week).week.theme}
              </span>
            )}
          </h2>
          <div className="space-y-3">
            {items.map((e) => (
              <LessonCard key={e.key} entry={e} hasNote={!!notes[e.lesson.id]} />
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
