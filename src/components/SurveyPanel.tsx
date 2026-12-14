"use client";

import Link from "next/link";
import { Empty, ErrorBox, Loading } from "./States";
import type { ClarityLevel, SurveySummary } from "@/data/types";
import { formatMonth, formatShortDate } from "@/lib/dates";
import { isDemo, useSurveyDashboard } from "@/lib/data";
import { lessonHref } from "@/lib/positions";

const LEVEL = {
  bem: { label: "Entendi bem", color: "bg-accent" },
  parte: { label: "Em parte", color: "bg-stone/60" },
  nao: { label: "Não entendi", color: "bg-[#C38E55]" },
} satisfies Record<ClarityLevel, { label: string; color: string }>;

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const pct = (n: number, total: number) => (total ? Math.round((n / total) * 100) : 0);
const nps = (m: SurveySummary) => (m.responses ? Math.round(((m.promoters - m.detractors) / m.responses) * 100) : null);

function Heading({ children, aside }: { children: string; aside?: string }) {
  return (
    <div className="mb-3 mt-10 flex items-baseline justify-between first:mt-0">
      <h2 className="eyebrow">{children}</h2>
      {aside && <span className="text-xs text-muted">{aside}</span>}
    </div>
  );
}

function ClarityBar({ bem, parte, nao }: { bem: number; parte: number; nao: number }) {
  const total = bem + parte + nao;
  return (
    <div className="flex h-2 overflow-hidden rounded-full bg-line" aria-hidden>
      <span className={LEVEL.bem.color} style={{ width: `${pct(bem, total)}%` }} />
      <span className={LEVEL.parte.color} style={{ width: `${pct(parte, total)}%` }} />
      <span className={LEVEL.nao.color} style={{ width: `${pct(nao, total)}%` }} />
    </div>
  );
}

/** Painel de pesquisa: professor vê as próprias aulas; admin vê tudo e a comparação entre professores. */
export function SurveyPanel({ admin }: { admin: boolean }) {
  const { data, isPending, error, refetch } = useSurveyDashboard();
  if (isPending) return <Loading />;
  if (error || !data) return <ErrorBox error={error} retry={() => refetch()} />;

  const answered = data.lessons.filter((l) => l.responses > 0);
  const current = data.months[0];

  return (
    <div>
      {/* Pesquisa mensal */}
      <Heading aside={current ? formatMonth(current.month) : undefined}>Pesquisa da academia</Heading>
      {!current || current.responses === 0 ? (
        <Empty>Nenhuma resposta neste mês ainda. O cartão aparece no Início dos alunos uma vez por mês.</Empty>
      ) : (
        <div className="rounded-2xl border border-line p-5">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <p className="text-[32px] font-semibold leading-none tabular-nums">{nps(current)}</p>
              <p className="mt-1.5 text-[12px] text-muted">NPS</p>
            </div>
            <div>
              <p className="text-[32px] font-semibold leading-none tabular-nums">{current.avgScore?.toFixed(1).replace(".", ",")}</p>
              <p className="mt-1.5 text-[12px] text-muted">Nota média</p>
            </div>
            <div>
              <p className="text-[32px] font-semibold leading-none tabular-nums">{current.responses}</p>
              <p className="mt-1.5 text-[12px] text-muted">{current.responses === 1 ? "Resposta" : "Respostas"}</p>
            </div>
          </div>
          <p className="mt-4 text-[13px] leading-relaxed text-muted">
            {plural(current.promoters, "promotor", "promotores")} (9–10), {plural(current.passives, "neutro", "neutros")} (7–8),{" "}
            {plural(current.detractors, "detrator", "detratores")} (0–6).
          </p>
          {data.months.length > 1 && (
            <ul className="mt-4 space-y-1.5 border-t border-line pt-4 text-[13px]">
              {data.months.slice(1, 6).map((m) => (
                <li key={m.surveyId} className="flex justify-between text-stone">
                  <span>{formatMonth(m.month)}</span>
                  <span className="tabular-nums">
                    {m.responses ? `NPS ${nps(m)} · ${m.responses} resp.` : "sem respostas"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {data.monthComments.length > 0 && (
        <>
          <Heading aside={`${data.monthComments.length}`}>Comentários da academia</Heading>
          <ul className="space-y-3">
            {data.monthComments.map((c, i) => (
              <li key={i} className="rounded-2xl border border-line bg-surface p-5">
                <p className="text-[12px] text-muted">
                  Nota {c.score} · {formatMonth(c.month)}
                  {c.contactName && (
                    <span className="text-accent">
                      {" "}
                      · {c.contactName} pode ser procurado{c.contactEmail ? ` (${c.contactEmail})` : ""}
                    </span>
                  )}
                </p>
                {c.improve && <p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed">{c.improve}</p>}
                {c.rotatingAnswer && (
                  <p className="mt-2 whitespace-pre-line text-[14px] leading-relaxed text-stone">{c.rotatingAnswer}</p>
                )}
              </li>
            ))}
          </ul>
        </>
      )}

      {/* Clareza das aulas */}
      <Heading aside={admin || isDemo ? "Todas as aulas" : "Aulas registradas por você"}>Clareza das aulas</Heading>
      {answered.length === 0 ? (
        <Empty>Nenhuma resposta ainda. No fim de cada aula, o aluno marca se entendeu bem, em parte ou não entendeu.</Empty>
      ) : (
        <>
          <ul className="flex flex-wrap gap-x-4 gap-y-1 pb-3 text-[12px] text-muted">
            {Object.values(LEVEL).map((l) => (
              <li key={l.label} className="flex items-center gap-1.5">
                <span className={`h-2 w-2 rounded-full ${l.color}`} />
                {l.label}
              </li>
            ))}
          </ul>
          <ul className="divide-y divide-line rounded-2xl border border-line">
            {answered.map((l) => (
              <li key={l.lessonId} className="px-5 py-4">
                <Link href={lessonHref(l.lessonId)} className="flex items-baseline justify-between gap-3">
                  <span className="truncate text-[15px] font-medium">{l.theme}</span>
                  <span className="shrink-0 text-[12px] tabular-nums text-muted">
                    {pct(l.bem, l.responses)}% bem · {l.responses}
                  </span>
                </Link>
                <p className="mb-2.5 mt-0.5 text-[12px] text-muted">
                  {l.firstDate ? formatShortDate(l.firstDate) : ""} · Prof. {l.coach}
                </p>
                <ClarityBar bem={l.bem} parte={l.parte} nao={l.nao} />
              </li>
            ))}
          </ul>
        </>
      )}

      {data.positions.length > 0 && (
        <>
          <Heading>Posições com mais dificuldade</Heading>
          <ul className="divide-y divide-line rounded-2xl border border-line">
            {data.positions.map((p) => (
              <li key={p.positionId} className="flex items-center justify-between px-5 py-3.5">
                <span>
                  <span className="block text-[15px]">{p.name}</span>
                  <span className="text-[12px] text-muted">{p.category}</span>
                </span>
                <span className="text-[13px] tabular-nums text-stone">
                  {p.confused} {p.confused === 1 ? "aluno" : "alunos"}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}

      {data.comments.length > 0 && (
        <>
          <Heading>Comentários das aulas</Heading>
          <ul className="space-y-3">
            {data.comments.map((c, i) => (
              <li key={i} className="rounded-2xl border border-line bg-surface p-5">
                <p className="text-[12px] text-muted">
                  {LEVEL[c.level].label} ·{" "}
                  <Link href={lessonHref(c.lessonId)} className="underline underline-offset-4">
                    {c.theme}
                  </Link>
                </p>
                <p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed">{c.comment}</p>
              </li>
            ))}
          </ul>
        </>
      )}

      {admin && data.coaches.length > 0 && (
        <>
          <Heading aside="Visível só para a administração">Por professor</Heading>
          <ul className="divide-y divide-line rounded-2xl border border-line">
            {data.coaches.map((c) => (
              <li key={c.coach} className="flex items-center justify-between px-5 py-3.5 text-[15px]">
                {c.coach}
                <span className="text-[13px] tabular-nums text-stone">
                  {pct(c.bem, c.responses)}% entendeu bem · {c.responses} resp.
                </span>
              </li>
            ))}
          </ul>
        </>
      )}

      <p className="mt-8 text-[12px] leading-relaxed text-muted">
        As respostas são anônimas. O nome do aluno só aparece quando ele autoriza o contato.
      </p>
    </div>
  );
}
