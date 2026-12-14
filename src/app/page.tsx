import { Card } from "@/components/Card";
import { Greeting } from "@/components/Greeting";
import { LatestLesson } from "@/components/LatestLesson";
import { SectionTitle } from "@/components/PageHeader";
import { AccountButton } from "@/components/AccountButton";
import { Wordmark } from "@/components/Logo";
import { academy, codePrinciples, currentPrincipleIndex, student, today, upcomingClasses } from "@/data/mock";
import { formatDayMonth, relativeDay } from "@/lib/dates";

export default function HomePage() {
  const principle = codePrinciples[currentPrincipleIndex];
  const principleWord = principle.title.replace(/^Seja\s+/i, "");

  return (
    <>
      <header className="pt-safe mb-10">
        <div className="mb-12 flex items-center justify-between">
          <Wordmark />
          <AccountButton />
        </div>
        <p className="eyebrow mb-3">{formatDayMonth(today)}</p>
        <h1 className="text-[32px] font-semibold leading-[1.1] tracking-[-0.02em]">
          <Greeting fallbackName={student.firstName} />
        </h1>
      </header>

      <LatestLesson />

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

      {/* Próximas aulas da grade */}
      <SectionTitle>Próximas aulas</SectionTitle>
      <ul className="divide-y divide-line rounded-2xl border border-line">
        {upcomingClasses.map((c) => (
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
      <p className="mt-4 px-1 text-[13px] leading-relaxed text-muted">
        Check-in, plano, presenças e graus ficam no Next Fit.{" "}
        <a href={academy.nextFitUrl} target="_blank" rel="noreferrer" className="text-stone underline underline-offset-4">
          Abrir o Next Fit
        </a>
      </p>

      <p className="mt-12 text-center text-[11px] uppercase tracking-[0.18em] text-muted">{academy.tagline}</p>
    </>
  );
}
