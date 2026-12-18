"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useSession } from "./AuthProvider";
import { LockIcon, releaseLabel, weekHref } from "./ProgramWeekDetail";
import { Loading } from "./States";
import { programNote } from "@/data/program";
import { isStaff, type LessonEntry } from "@/data/types";
import { formatShortDate, nowInRio, parseIso, useToday } from "@/lib/dates";
import { hasContent, useLessonEntries, useProgramContent } from "@/lib/data";
import { lessonHref } from "@/lib/positions";
import { contentKey, cycleStatus, cycleWeeks, isReleased, programWeekOf } from "@/lib/program";

const pad = (n: number) => String(n).padStart(2, "0");
const year = (iso: string) => parseIso(iso).getUTCFullYear();
const longDate = (iso: string) => `${formatShortDate(iso)}/${year(iso)}`;

/** Programa do Método Raiz: o ciclo de 16 semanas, com as datas e as aulas registradas. */
export function Program() {
  const today = useToday();
  const user = useSession();
  const { entries, isPending } = useLessonEntries();
  const program = useProgramContent();
  const current = today ? programWeekOf(today) : null;
  const [offset, setOffset] = useState(0);

  // Aulas do diário agrupadas por semana (segunda-feira).
  const byWeek = useMemo(() => {
    const map = new Map<string, LessonEntry[]>();
    for (const e of entries) {
      const key = programWeekOf(e.session.date).start;
      const list = map.get(key) ?? [];
      if (!list.some((x) => x.lesson.id === e.lesson.id)) list.push(e);
      map.set(key, list);
    }
    return map;
  }, [entries]);

  if (!today || !current || isPending || program.isPending) return <Loading />;

  const cycle = current.cycle + offset;
  const weeks = cycleWeeks(cycle);
  const blocks = [...new Set(weeks.map((w) => w.block))];
  const staff = isStaff(user);
  const now = nowInRio();

  return (
    <div>
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-line px-4 py-3">
        <button type="button" onClick={() => setOffset((o) => o - 1)} className="px-1 text-[13px] text-stone" aria-label="Ciclo anterior">
          ← Anterior
        </button>
        <div className="text-center">
          <p className="text-[13px] font-medium">
            Ciclo {cycle} · {cycleStatus(cycle, today)}
          </p>
          <p className="text-[12px] text-muted">
            {longDate(weeks[0].start)} a {longDate(weeks[15].end)}
          </p>
        </div>
        <button type="button" onClick={() => setOffset((o) => o + 1)} className="px-1 text-[13px] text-stone" aria-label="Próximo ciclo">
          Próximo →
        </button>
      </div>
      {offset !== 0 && (
        <button type="button" onClick={() => setOffset(0)} className="mt-2 w-full text-center text-[13px] text-accent">
          Voltar ao ciclo atual
        </button>
      )}

      {blocks.map((block) => (
        <section key={block} className="mt-8">
          <h2 className="eyebrow mb-3">{block}</h2>
          <ol className="divide-y divide-line border-y border-line">
            {weeks
              .filter((w) => w.block === block)
              .map((w) => {
                const isCurrent = w.start === current.start;
                const past = w.end < today && !isCurrent;
                const lessons = byWeek.get(w.start) ?? [];
                const open = isReleased(cycle, w.n, now);
                const ready = hasContent(program.data?.[contentKey(cycle, w.n)]);
                const href = weekHref(cycle, w.n);
                return (
                  <li
                    key={w.start}
                    className={`grid grid-cols-[34px_1fr] gap-3 py-4 ${isCurrent ? "-mx-3 rounded-xl bg-surface px-3 ring-1 ring-accent/60" : ""}`}
                  >
                    <span className={`pt-0.5 text-[15px] tabular-nums ${isCurrent ? "font-semibold text-accent" : w.week.highlight ? "font-semibold text-paper" : "text-muted"}`}>
                      {pad(w.n)}
                    </span>
                    <div className={past ? "opacity-70" : ""}>
                      <div className="flex items-baseline justify-between gap-3">
                        {open || staff ? (
                          <Link
                            href={href}
                            className={`text-[15px] leading-snug underline decoration-line underline-offset-4 ${w.week.highlight ? "font-semibold" : "font-medium"}`}
                          >
                            {w.week.theme}
                          </Link>
                        ) : (
                          <p className={`text-[15px] leading-snug ${w.week.highlight ? "font-semibold" : "font-medium"}`}>{w.week.theme}</p>
                        )}
                        <span className="shrink-0 text-[12px] tabular-nums text-muted">
                          {formatShortDate(w.start)} a {formatShortDate(w.end)}
                        </span>
                      </div>
                      <p className="mt-1 text-[13px] leading-relaxed text-stone">{w.week.description}</p>
                      {staff ? (
                        <p className="mt-2 text-[12px] text-muted">
                          <span className={ready ? "text-accent" : ""}>{ready ? "Conteúdo pronto" : "Sem conteúdo"}</span>
                          {" · "}
                          {open ? "Aberta para alunos" : `Libera em ${releaseLabel(cycle, w.n, today)}`}
                        </p>
                      ) : (
                        !open && (
                          <p className="mt-2 flex items-center gap-1.5 text-[12px] text-muted">
                            <LockIcon className="h-3.5 w-3.5" />
                            Libera em {releaseLabel(cycle, w.n, today)}
                          </p>
                        )
                      )}
                      {isCurrent && (
                        <span className="mt-2 inline-block rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-medium text-ink">Esta semana</span>
                      )}
                      {lessons.length > 0 ? (
                        <ul className="mt-2 space-y-1">
                          {lessons.map((e) => (
                            <li key={e.lesson.id}>
                              <Link href={lessonHref(e.lesson.id, e.session.id)} className="text-[13px] text-paper underline decoration-line underline-offset-4">
                                {e.lesson.theme}
                              </Link>
                              <span className="text-[12px] text-muted"> · Prof. {e.lesson.coach}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        staff &&
                        !(w.start > today) && <p className="mt-2 text-[12px] text-muted">Nenhuma aula registrada.</p>
                      )}
                    </div>
                  </li>
                );
              })}
          </ol>
        </section>
      ))}

      <p className="mt-6 text-[13px] text-muted">{programNote}</p>
    </div>
  );
}
