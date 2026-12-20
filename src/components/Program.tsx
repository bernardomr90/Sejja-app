"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { useSession } from "./AuthProvider";
import { LockIcon, aulaOpen, hasLessonContent, releaseLabel, weekHref } from "./ProgramWeekDetail";
import { Loading } from "./States";
import { programLessons, programNote } from "@/data/program";
import { isStaff, type LessonEntry } from "@/data/types";
import { formatShortDate, parseIso, useToday } from "@/lib/dates";
import { useLessonEntries, useProgramLessons } from "@/lib/data";
import { lessonHref } from "@/lib/positions";
import { cycleStatus, cycleWeeks, lessonKey, programWeekOf } from "@/lib/program";

const pad = (n: number) => String(n).padStart(2, "0");
const year = (iso: string) => parseIso(iso).getUTCFullYear();
const longDate = (iso: string) => `${formatShortDate(iso)}/${year(iso)}`;
/** "Aula 1 aberta" ou "Aulas 1 e 2 abertas". */
export const openLabel = (aulas: number[]) =>
  aulas.length === 1 ? `Aula ${aulas[0]} aberta` : `Aulas ${aulas.join(" e ")} abertas`;

/** Programa do Método SEJJA: o ciclo de 16 semanas, com as datas e as aulas registradas. */
export function Program() {
  const today = useToday();
  const user = useSession();
  const { entries, isPending } = useLessonEntries();
  const program = useProgramLessons();
  const current = today ? programWeekOf(today) : null;
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  // Ciclo escolhido fica no endereço (?ciclo=1): continua o mesmo ao voltar de uma semana.
  const asked = Number(params.get("ciclo"));
  const chosen = Number.isInteger(asked) && asked >= 1 ? asked : null;
  const goTo = (c: number | null) => {
    const next = new URLSearchParams(params.toString());
    if (c === null) next.delete("ciclo");
    else next.set("ciclo", String(c));
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  };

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

  const cycle = chosen ?? current.cycle;
  const weeks = cycleWeeks(cycle);
  const blocks = [...new Set(weeks.map((w) => w.block))];
  const staff = isStaff(user);
  const now = Date.now();

  return (
    <div>
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-line px-4 py-3">
        {cycle > 1 ? (
          <button type="button" onClick={() => goTo(cycle - 1)} className="px-1 text-[13px] text-stone" aria-label="Ciclo anterior">
            ← Anterior
          </button>
        ) : (
          // O Ciclo 1 é o primeiro: sem "Anterior", com o espaço mantido.
          <span className="invisible px-1 text-[13px]" aria-hidden>
            ← Anterior
          </span>
        )}
        <div className="text-center">
          <p className="text-[13px] font-medium">
            Ciclo {cycle} · {cycleStatus(cycle, today)}
          </p>
          <p className="text-[12px] text-muted">
            {longDate(weeks[0].start)} a {longDate(weeks[15].end)}
          </p>
        </div>
        <button type="button" onClick={() => goTo(cycle + 1)} className="px-1 text-[13px] text-stone" aria-label="Próximo ciclo">
          Próximo →
        </button>
      </div>
      {cycle !== current.cycle && (
        <button type="button" onClick={() => goTo(null)} className="mt-2 w-full text-center text-[13px] text-accent">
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
                const aulas = programLessons.map(({ n: a }) => {
                  const lesson = program.data?.[lessonKey(cycle, w.n, a)];
                  return { a, open: aulaOpen(cycle, w.n, a, lesson, now), ready: hasLessonContent(lesson) };
                });
                // A semana abre com a Aula 1.
                const open = aulas[0].open;
                const ready = aulas.filter((x) => x.ready).length;
                const next = aulas.find((x) => !x.open);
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
                          <span className={ready === aulas.length ? "text-accent" : ""}>
                            Aulas gravadas: {ready} de {aulas.length}
                          </span>
                          {" · "}
                          {next ? `Aula ${next.a} libera ${releaseLabel(cycle, w.n, next.a, today)}` : "Todas abertas"}
                        </p>
                      ) : !open ? (
                        <p className="mt-2 flex items-center gap-1.5 text-[12px] text-muted">
                          <LockIcon className="h-3.5 w-3.5" />
                          Aula 1 libera {releaseLabel(cycle, w.n, 1, today)}
                        </p>
                      ) : (
                        next && (
                          <p className="mt-2 text-[12px] text-muted">
                            {openLabel(aulas.filter((x) => x.open).map((x) => x.a))}
                            {" · "}
                            Aula {next.a} libera {releaseLabel(cycle, w.n, next.a, today)}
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
