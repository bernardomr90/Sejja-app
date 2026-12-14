import Link from "next/link";
import { Card } from "@/components/Card";
import { Greeting } from "@/components/Greeting";
import { SectionTitle } from "@/components/PageHeader";
import { Wordmark } from "@/components/Logo";
import { academy, codePrinciples, currentPrincipleIndex, student, today, upcomingClasses } from "@/data/mock";
import { formatDayMonth, relativeDay } from "@/lib/dates";

export default function HomePage() {
  const [next, ...later] = upcomingClasses;
  const principle = codePrinciples[currentPrincipleIndex];
  const principleWord = principle.title.replace(/^Seja\s+/i, "");

  return (
    <>
      <header className="pt-safe mb-10">
        <Wordmark className="mb-12" />
        <p className="eyebrow mb-3">{formatDayMonth(today)}</p>
        <h1 className="text-[32px] font-semibold leading-[1.1] tracking-[-0.02em]">
          <Greeting name={student.firstName} />
        </h1>
      </header>

      {/* Próxima aula */}
      <Card tone="light" padding="p-6">
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-graphite/70">Próxima aula</p>
          <span className="rounded-full bg-ink px-2.5 py-1 text-[11px] font-medium text-paper">
            {relativeDay(next.date, today)}
          </span>
        </div>
        <p className="mt-6 text-[56px] font-semibold leading-none tracking-[-0.04em]">{next.time}</p>
        <p className="mt-3 text-lg font-medium">{next.name}</p>
        <p className="mt-1 text-sm text-graphite/70">
          Prof. {next.coach} · {next.durationMin} min
        </p>
        <div className="mt-6 border-t border-ink/10 pt-4 text-[13px] text-graphite/70">
          Check-in pelo Next Fit.{" "}
          <a href={academy.nextFitUrl} target="_blank" rel="noreferrer" className="font-medium text-ink underline underline-offset-4">
            Abrir
          </a>
        </div>
      </Card>

      {later.length > 0 && (
        <ul className="mt-3 divide-y divide-line rounded-2xl border border-line">
          {later.map((c) => (
            <li key={`${c.date}-${c.time}`} className="flex items-center justify-between px-5 py-4">
              <div>
                <p className="text-[15px] font-medium">{c.name}</p>
                <p className="mt-0.5 text-[13px] text-muted">
                  {relativeDay(c.date, today)} · Prof. {c.coach}
                </p>
              </div>
              <span className="text-[15px] tabular-nums text-stone">{c.time}</span>
            </li>
          ))}
        </ul>
      )}

      {/* Código SEJJA */}
      <SectionTitle aside="Princípio da semana">Código SEJJA</SectionTitle>
      <Card className="relative overflow-hidden" padding="p-6">
        <p className="text-sm text-muted">Seja</p>
        <p className="mt-1 text-[40px] font-semibold leading-none tracking-[-0.03em] text-accent">{principleWord}</p>
        <p className="mt-6 text-[15px] leading-relaxed text-stone">{principle.text}</p>
        <div className="mt-6 border-t border-line pt-5">
          <p className="eyebrow mb-2">Nesta semana</p>
          <p className="text-[15px] leading-relaxed text-paper">{principle.practice}</p>
        </div>
      </Card>

      <div className="mt-3 grid grid-cols-2 gap-3">
        <Link href="/aula" className="rounded-2xl border border-line p-5 transition-colors hover:border-graphite">
          <p className="eyebrow">Aula da semana</p>
          <p className="mt-3 text-[15px] font-medium leading-snug">Ver tema e resumo</p>
        </Link>
        <Link href="/grau" className="rounded-2xl border border-line p-5 transition-colors hover:border-graphite">
          <p className="eyebrow">Meu grau</p>
          <p className="mt-3 text-[15px] font-medium leading-snug">Ver progresso</p>
        </Link>
      </div>

      <p className="mt-12 text-center text-[11px] tracking-[0.18em] text-muted uppercase">{academy.tagline}</p>
    </>
  );
}
