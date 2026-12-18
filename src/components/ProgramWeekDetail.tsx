"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { useSession } from "./AuthProvider";
import { PageHeader, SectionTitle } from "./PageHeader";
import { PositionDetail } from "./PositionDetail";
import { ProgramWeekForm } from "./ProgramWeekForm";
import { Empty, ErrorBox, Loading } from "./States";
import { VideoBlock } from "./VideoBlock";
import { isStaff } from "@/data/types";
import { formatShortDate, nowInRio, useToday } from "@/lib/dates";
import { hasContent, useLessonEntries, useProgramContent } from "@/lib/data";
import { lessonHref } from "@/lib/positions";
import { CYCLE_WEEKS, contentKey, cycleWeeks, isReleased, programWeekOf, releaseOf } from "@/lib/program";

const pad = (n: number) => String(n).padStart(2, "0");

/** Libera em 21/12, às 06:00 (com o ano, se não for o ano corrente). */
export function releaseLabel(cycle: number, n: number, today?: string) {
  const r = releaseOf(cycle, n);
  const year = r.date.slice(0, 4);
  const withYear = today && today.slice(0, 4) !== year ? `/${year}` : "";
  return `${formatShortDate(r.date)}${withYear}, às ${r.time}`;
}

/** Link da página de uma semana de um ciclo. */
export const weekHref = (cycle: number, n: number) => `/aulas/semana?c=${cycle}&n=${n}`;

/** Uma semana de um ciclo do programa: o conteúdo gravado (aberto aos alunos a partir da liberação). */
export function ProgramWeekDetail() {
  const params = useSearchParams();
  const n = Number(params.get("n"));
  const today = useToday();
  const user = useSession();
  const program = useProgramContent();
  const { entries } = useLessonEntries();
  const [editing, setEditing] = useState(false);

  const current = today ? programWeekOf(today) : null;
  // Sem ?c=, o ciclo atual.
  const cParam = params.get("c");
  const cycle = cParam ? Number(cParam) : current?.cycle;
  const valid = Number.isInteger(n) && n >= 1 && n <= CYCLE_WEEKS && (!cParam || (Number.isInteger(cycle) && cycle! >= 1));
  // A semana n daquele ciclo, com as datas.
  const dated = current && valid && cycle ? cycleWeeks(cycle)[n - 1] : null;

  // Aulas do diário dadas nesta semana do ciclo atual.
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
        <PageHeader eyebrow="Método Raiz" title="Semana não encontrada." />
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
  const released = isReleased(c, n, nowInRio());
  const content = program.data?.[contentKey(c, n)];
  const previous = program.data?.[contentKey(c - 1, n)];
  const positionName = Object.fromEntries((content?.positions ?? []).map((p) => [p.id, p.name]));
  const isCurrent = dated.start === current!.start;

  return (
    <>
      <PageHeader
        eyebrow={`Ciclo ${c} · Semana ${pad(n)} de 16 · ${dated.block}`}
        title={dated.week.theme}
        subtitle={dated.week.description}
      />

      <p className="-mt-4 mb-8 text-[13px] text-muted">
        {isCurrent ? "Esta semana" : "Semana"}: {formatShortDate(dated.start)} a {formatShortDate(dated.end)}/{dated.end.slice(0, 4)}
      </p>

      {!released && !staff ? (
        <div className="rounded-2xl border border-line p-6 text-center">
          <LockIcon />
          <p className="mt-3 text-[15px] font-medium">Conteúdo fechado</p>
          <p className="mt-1.5 text-[14px] leading-relaxed text-stone">
            Libera em {releaseLabel(c, n, today)}, depois da primeira aula da semana.
          </p>
        </div>
      ) : (
        <>
          {staff && (
            <div className="mb-8 rounded-2xl border border-line px-4 py-3 text-[13px] leading-relaxed">
              <p className="text-stone">
                {released ? "Aberta para os alunos." : `Fechada para os alunos. Libera em ${releaseLabel(c, n, today)}.`}{" "}
                {hasContent(content) ? "Conteúdo pronto." : "Sem conteúdo gravado."}
              </p>
              {!editing && (
                <button type="button" onClick={() => setEditing(true)} className="mt-2 font-medium text-accent">
                  {hasContent(content) ? "Editar conteúdo" : "Gravar conteúdo"}
                </button>
              )}
            </div>
          )}

          {editing ? (
            <ProgramWeekForm
              cycle={c}
              week={dated.week}
              initial={content}
              previous={hasContent(previous) ? previous : undefined}
              onDone={() => setEditing(false)}
              onCancel={() => setEditing(false)}
            />
          ) : !hasContent(content) ? (
            !staff && <Empty>O conteúdo desta semana ainda não foi publicado.</Empty>
          ) : (
            <>
              {content!.videos.length > 0 && (
                <div className="space-y-5">
                  {content!.videos.map((v) => (
                    <VideoBlock key={v.id} video={v} caption={v.positionId ? positionName[v.positionId] : undefined} />
                  ))}
                </div>
              )}
              {content!.summary && (
                <p className={`whitespace-pre-line text-[17px] leading-relaxed text-stone ${content!.videos.length ? "mt-8" : ""}`}>
                  {content!.summary}
                </p>
              )}
              {content!.positions.length > 0 && (
                <>
                  <SectionTitle aside={`${content!.positions.length} ${content!.positions.length === 1 ? "posição" : "posições"}`}>
                    Posições da semana
                  </SectionTitle>
                  <div className="space-y-3">
                    {content!.positions.map((p, i) => (
                      <PositionDetail key={p.id} position={p} index={i} />
                    ))}
                  </div>
                </>
              )}
            </>
          )}
        </>
      )}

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

      <Link href="/aulas?ver=programa" className="mt-10 inline-block text-[14px] text-muted underline underline-offset-4">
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
