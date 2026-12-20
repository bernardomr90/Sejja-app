"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { useSession } from "./AuthProvider";
import { PageHeader, SectionTitle } from "./PageHeader";
import { PositionDetail } from "./PositionDetail";
import { LessonQuestions } from "./LessonQuestions";
import { ProgramWeekForm } from "./ProgramWeekForm";
import { ErrorBox, Loading } from "./States";
import { VideoBlock } from "./VideoBlock";
import { programLessons } from "@/data/program";
import { isStaff, type ProgramLesson } from "@/data/types";
import { formatShortDate, parseIso, useToday } from "@/lib/dates";
import { isProgramLessonOpen, useLessonEntries, useProgramLessons } from "@/lib/data";
import { lessonHref } from "@/lib/positions";
import { CYCLE_WEEKS, cycleWeeks, lessonKey, lessonReleaseOf, programWeekOf } from "@/lib/program";

const pad = (n: number) => String(n).padStart(2, "0");
const shortWeekday = (iso: string) =>
  new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC", weekday: "short" }).format(parseIso(iso)).replace(".", "");

/** "ter, 15/12, às 21:00" (com o ano, se não for o ano corrente). */
export function releaseLabel(cycle: number, week: number, aula: number, today?: string) {
  const r = lessonReleaseOf(cycle, week, aula);
  const year = r.date.slice(0, 4);
  const withYear = today && today.slice(0, 4) !== year ? `/${year}` : "";
  return `${shortWeekday(r.date)}, ${formatShortDate(r.date)}${withYear}, às ${r.time}`;
}

/** A aula já abriu? Gravada: vale o horário gravado; sem gravação: a regra da grade. */
export function aulaOpen(cycle: number, week: number, aula: number, lesson?: ProgramLesson, now = Date.now()) {
  return lesson ? isProgramLessonOpen(lesson, now) : now >= Date.parse(lessonReleaseOf(cycle, week, aula).iso);
}

/** Aula gravada com algum conteúdo. */
export const hasLessonContent = (l?: ProgramLesson) =>
  !!l && (!!l.title.trim() || !!l.summary.trim() || l.positions.length > 0 || l.videos.length > 0);

/** Link da página de uma semana de um ciclo. */
export const weekHref = (cycle: number, n: number) => `/aulas/semana?c=${cycle}&n=${n}`;

/** Uma semana de um ciclo do programa: as 3 aulas gravadas, cada uma aberta no fim do seu último dia. */
export function ProgramWeekDetail() {
  const params = useSearchParams();
  const n = Number(params.get("n"));
  const today = useToday();
  const user = useSession();
  const program = useProgramLessons();
  const { entries } = useLessonEntries();
  const [editing, setEditing] = useState<number | null>(null);

  const current = today ? programWeekOf(today) : null;
  // Sem ?c=, o ciclo atual.
  const cParam = params.get("c");
  const cycle = cParam ? Number(cParam) : current?.cycle;
  const valid = Number.isInteger(n) && n >= 1 && n <= CYCLE_WEEKS && (!cParam || (Number.isInteger(cycle) && cycle! >= 1));
  // A semana n daquele ciclo, com as datas.
  const dated = current && valid && cycle ? cycleWeeks(cycle)[n - 1] : null;

  // Aulas do diário dadas nesta semana.
  const lessons = useMemo(() => {
    if (!dated) return [];
    const seen = new Set<string>();
    return entries.filter((e) => {
      if (e.session.date < dated.start || e.session.date > dated.end || seen.has(e.lesson.id)) return false;
      seen.add(e.lesson.id);
      return true;
    });
  }, [entries, dated]);

  if (!valid) {
    return (
      <>
        <PageHeader eyebrow="Método SEJJA" title="Semana não encontrada." />
        <Link href="/aulas?ver=programa" className="text-[15px] text-stone underline underline-offset-4">
          Ver o programa
        </Link>
      </>
    );
  }
  if (!today || !dated || program.isPending) return <Loading />;
  if (program.error) return <ErrorBox error={program.error} retry={() => program.refetch()} />;

  const staff = isStaff(user);
  const c = dated.cycle;
  const isCurrent = dated.start === current!.start;
  const now = Date.now();

  return (
    <>
      <PageHeader
        eyebrow={`Ciclo ${c} · Semana ${pad(n)} de 16 · ${dated.block}`}
        title={dated.week.theme}
        subtitle={dated.week.description}
      />

      <p className="-mt-4 mb-2 text-[13px] text-muted">
        {isCurrent ? "Esta semana" : "Semana"}: {formatShortDate(dated.start)} a {formatShortDate(dated.end)}/{dated.end.slice(0, 4)}
      </p>
      <p className="mb-6 text-[13px] leading-relaxed text-muted">
        Três aulas por semana. Cada uma abre no fim do último dia em que é dada. Sábado é Open Mat.
      </p>

      <div className="space-y-4">
        {programLessons.map(({ n: aula, label }) => {
          const lesson = program.data?.[lessonKey(c, n, aula)];
          const open = aulaOpen(c, n, aula, lesson, now);
          const ready = hasLessonContent(lesson);
          const previous = program.data?.[lessonKey(c - 1, n, aula)];
          const positionName = Object.fromEntries((lesson?.positions ?? []).map((p) => [p.id, p.name]));
          return (
            <section key={aula} id={`aula-${aula}`} className="rounded-2xl border border-line p-4">
              <div className="flex items-baseline justify-between gap-3">
                <p className="eyebrow">
                  Aula {aula} · {label}
                </p>
                {!open && (
                  <span className="flex shrink-0 items-center gap-1 text-[12px] text-muted">
                    <LockIcon className="h-3.5 w-3.5" />
                    {staff ? "Fechada" : ""}
                  </span>
                )}
              </div>

              {staff && editing !== aula && (
                <div className="mt-2 text-[13px] leading-relaxed">
                  <p className="text-stone">
                    {open ? "Aberta para os alunos." : `Libera ${releaseLabel(c, n, aula, today)}.`}{" "}
                    {ready ? "Conteúdo pronto." : "Sem conteúdo gravado."}
                  </p>
                  <button type="button" onClick={() => setEditing(aula)} className="mt-1 font-medium text-accent">
                    {ready ? "Editar aula" : "Gravar aula"}
                  </button>
                </div>
              )}

              {editing === aula ? (
                <div className="mt-4">
                  <ProgramWeekForm
                    cycle={c}
                    week={dated.week}
                    aula={aula}
                    initial={lesson}
                    previous={hasLessonContent(previous) ? previous : undefined}
                    onDone={() => setEditing(null)}
                    onCancel={() => setEditing(null)}
                  />
                </div>
              ) : !open && !staff ? (
                <p className="mt-3 text-[14px] leading-relaxed text-stone">Libera {releaseLabel(c, n, aula, today)}, depois da aula.</p>
              ) : !ready ? (
                !staff && <p className="mt-3 text-[14px] leading-relaxed text-muted">O conteúdo desta aula ainda não foi publicado.</p>
              ) : (
                <div className="mt-4">
                  {lesson!.title && <h2 className="text-[19px] font-semibold leading-snug tracking-[-0.01em]">{lesson!.title}</h2>}
                  {lesson!.videos.length > 0 && (
                    <div className={`space-y-5 ${lesson!.title ? "mt-4" : ""}`}>
                      {lesson!.videos.map((v) => (
                        <VideoBlock key={v.id} video={v} caption={v.positionId ? positionName[v.positionId] : undefined} />
                      ))}
                    </div>
                  )}
                  {lesson!.summary && (
                    <p className={`whitespace-pre-line text-[16px] leading-relaxed text-stone ${lesson!.title || lesson!.videos.length ? "mt-4" : ""}`}>
                      {lesson!.summary}
                    </p>
                  )}
                  {lesson!.positions.length > 0 && (
                    <div className="mt-5 space-y-3">
                      {lesson!.positions.map((p, i) => (
                        <PositionDetail key={p.id} position={p} index={i} />
                      ))}
                    </div>
                  )}
                  {(open || staff) && (
                    <div className="mt-6 border-t border-line pt-5">
                      <p className="eyebrow mb-3">Dúvidas</p>
                      <LessonQuestions target={{ programLessonId: lesson!.id }} />
                    </div>
                  )}
                </div>
              )}
            </section>
          );
        })}
      </div>

      {lessons.length > 0 && (
        <>
          <SectionTitle>Aulas do diário nessa semana</SectionTitle>
          <ul className="divide-y divide-line border-y border-line">
            {lessons.map((e) => (
              <li key={e.lesson.id}>
                <Link href={lessonHref(e.lesson.id, e.session.id)} className="flex items-baseline justify-between gap-3 py-3">
                  <span className="text-[15px]">{e.lesson.theme}</span>
                  <span className="shrink-0 text-[12px] text-muted">
                    {formatShortDate(e.session.date)} · Prof. {e.lesson.coach}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}

      <Link href={`/aulas?ver=programa&ciclo=${c}`} className="mt-10 inline-block text-[14px] text-muted underline underline-offset-4">
        Programa completo
      </Link>
    </>
  );
}

export function LockIcon({ className = "mx-auto h-6 w-6 text-muted" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden>
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  );
}
