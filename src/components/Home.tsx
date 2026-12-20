"use client";

import Link from "next/link";
import { AccountButton } from "./AccountButton";
import { Card } from "./Card";
import { Greeting } from "./Greeting";
import { LatestLesson } from "./LatestLesson";
import { NewBonus } from "./NewBonus";
import { QuestionsNotice } from "./QuestionsNotice";
import { Wordmark } from "./Logo";
import { MonthlySurvey } from "./MonthlySurvey";
import { SectionTitle } from "./PageHeader";
import { academy } from "@/data/config";
import { formatDayMonth, nowInRio, relativeDay, useToday } from "@/lib/dates";
import { principleOfWeek, upcomingClasses } from "@/lib/schedule";
import { programWeekOf } from "@/lib/program";
import { programLessons } from "@/data/program";
import { aulaOpen, releaseLabel } from "./ProgramWeekDetail";
import { openLabel } from "./Program";

export function Home() {
  const today = useToday();
  if (!today) return null;

  const principle = principleOfWeek(today);
  const principleWord = principle.title.replace(/^Seja\s+/i, "").replace(/\.$/, "");
  const upcoming = upcomingClasses(today, nowInRio().time);
  const program = programWeekOf(today);
  const opened = programLessons.filter((l) => aulaOpen(program.cycle, program.n, l.n)).map((l) => l.n);
  const nextAula = programLessons.find((l) => !opened.includes(l.n));

  return (
    <>
      <header className="pt-safe mb-10">
        <div className="mb-12 flex items-center justify-between">
          <Wordmark />
          <AccountButton />
        </div>
        <p className="eyebrow mb-3">{formatDayMonth(today)}</p>
        <h1 className="text-[32px] font-semibold leading-[1.1] tracking-[-0.02em]">
          <Greeting />
        </h1>
      </header>

      <LatestLesson today={today} />

      <QuestionsNotice />

      <NewBonus />

      {/* Método SEJJA: semana do ciclo de 16 semanas */}
      <SectionTitle aside={`Ciclo ${program.cycle} · Semana ${String(program.n).padStart(2, "0")} de 16`}>Método SEJJA</SectionTitle>
      <Card padding="p-6">
        <p className="eyebrow">{program.block}</p>
        <p className="mt-3 text-[26px] font-semibold leading-[1.1] tracking-[-0.02em]">{program.week.theme}</p>
        <p className="mt-2 text-[15px] leading-relaxed text-stone">{program.week.description}</p>
        <p className="mt-4 text-[13px] text-muted">
          {opened.length === programLessons.length
            ? "As três aulas da semana estão abertas"
            : opened.length > 0 && openLabel(opened)}
          {opened.length > 0 && nextAula && " · "}
          {nextAula && `Aula ${nextAula.n} libera ${releaseLabel(program.cycle, program.n, nextAula.n, today)}`}
        </p>
        <Link
          href={`/aulas/semana?c=${program.cycle}&n=${program.n}`}
          className="mt-5 flex items-center justify-between border-t border-line pt-4 text-[14px] text-paper"
        >
          Ver o conteúdo da semana
          <span aria-hidden>→</span>
        </Link>
        <Link href="/aulas?ver=programa" className="mt-3 flex items-center justify-between text-[14px] text-muted">
          Programa completo
          <span aria-hidden>→</span>
        </Link>
      </Card>

      <MonthlySurvey />

      {/* Código SEJJA */}
      <SectionTitle aside="Fundamento da semana">Código Sejja</SectionTitle>
      <Card className="relative overflow-hidden" padding="p-6">
        <p className="text-sm text-muted">Seja</p>
        <p
          className={`mt-1 font-semibold tracking-[-0.03em] text-accent ${
            principleWord.length > 14 ? "text-[28px] leading-[1.1]" : "text-[40px] leading-none"
          }`}
        >
          {principleWord}
        </p>
        {principle.text && <p className="mt-6 text-[15px] leading-relaxed text-stone">{principle.text}</p>}
      </Card>

      {/* Próximas aulas da grade */}
      <SectionTitle>Próximas aulas</SectionTitle>
      <ul className="divide-y divide-line rounded-2xl border border-line">
        {upcoming.map((c) => (
          <li key={`${c.date}-${c.time}`} className="flex items-center justify-between px-5 py-4">
            <div>
              <p className="text-[15px] font-medium">{c.name}</p>
              <p className="mt-0.5 text-[13px] text-muted">
                {relativeDay(c.date, today)}
                {c.coaches?.length ? ` · Prof. ${c.coaches.join(" e ")}` : ""}
              </p>
            </div>
            <span className="text-[15px] tabular-nums text-stone">
              {c.time}–{c.end}
            </span>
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
