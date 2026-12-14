import type { Metadata } from "next";
import { Card } from "@/components/Card";
import { PageHeader, SectionTitle } from "@/components/PageHeader";
import { attendance, today, weeklyGoal } from "@/data/mock";
import { formatMonthYear, monthMatrix, parseIso, weekStreak, weeklyCounts } from "@/lib/dates";

export const metadata: Metadata = { title: "Treinos" };

const WEEKDAYS = ["S", "T", "Q", "Q", "S", "S", "D"];

function MonthCalendar({ year, month, trained }: { year: number; month: number; trained: Set<string> }) {
  const rows = monthMatrix(year, month);
  const label = formatMonthYear(new Date(Date.UTC(year, month, 1)));
  const count = rows.flat().filter((d) => d && trained.has(d)).length;
  return (
    <Card>
      <div className="mb-4 flex items-baseline justify-between">
        <h3 className="text-[15px] font-medium">{label}</h3>
        <span className="text-xs text-muted tabular-nums">
          {count} {count === 1 ? "treino" : "treinos"}
        </span>
      </div>
      <div className="grid grid-cols-7 gap-y-1.5 text-center">
        {WEEKDAYS.map((d, i) => (
          <span key={i} className="pb-1 text-[10px] font-medium tracking-[0.12em] text-muted">
            {d}
          </span>
        ))}
        {rows.flat().map((iso, i) => {
          if (!iso) return <span key={i} />;
          const day = parseIso(iso).getUTCDate();
          const isTrained = trained.has(iso);
          const isToday = iso === today;
          const isFuture = iso > today;
          return (
            <span key={iso} className="flex items-center justify-center">
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-full text-[13px] tabular-nums ${
                  isTrained
                    ? "bg-accent font-semibold text-ink"
                    : isFuture
                      ? "text-graphite"
                      : "text-stone"
                } ${isToday && !isTrained ? "ring-1 ring-stone" : ""} ${isToday && isTrained ? "ring-2 ring-paper ring-offset-2 ring-offset-surface" : ""}`}
                aria-label={isTrained ? `${day}: treinou` : undefined}
              >
                {day}
              </span>
            </span>
          );
        })}
      </div>
    </Card>
  );
}

export default function TrainingPage() {
  const streak = weekStreak(attendance, today);
  const weeks = weeklyCounts(attendance, today, 12);
  const last4 = weeks.slice(-5, -1); // 4 semanas completas antes da atual
  const avg = last4.reduce((s, w) => s + w.count, 0) / last4.length;
  const maxCount = Math.max(weeklyGoal + 1, ...weeks.map((w) => w.count));
  const trained = new Set(attendance);

  const ref = parseIso(today);
  const y = ref.getUTCFullYear();
  const m = ref.getUTCMonth();
  const prev = new Date(Date.UTC(y, m - 1, 1));

  return (
    <>
      <PageHeader eyebrow="Treinos" title="Constância se constrói semana a semana." />

      <Card tone="light" padding="p-6">
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-graphite/70">Sequência</p>
        <p className="mt-4 flex items-baseline gap-3">
          <span className="text-[72px] font-semibold leading-none tracking-[-0.05em] tabular-nums">{streak}</span>
          <span className="text-lg font-medium">{streak === 1 ? "semana" : "semanas"} seguidas</span>
        </p>
        <p className="mt-3 text-sm text-graphite/70">Com pelo menos um treino em cada semana.</p>
      </Card>

      <div className="mt-3 grid grid-cols-2 gap-3">
        <Card>
          <p className="eyebrow">Média 4 sem.</p>
          <p className="mt-3 text-3xl font-semibold tabular-nums tracking-[-0.02em]">
            {avg.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}
            <span className="ml-1 text-sm font-normal text-muted">/sem</span>
          </p>
        </Card>
        <Card>
          <p className="eyebrow">Meta</p>
          <p className="mt-3 text-3xl font-semibold tabular-nums tracking-[-0.02em]">
            {weeklyGoal}x<span className="ml-1 text-sm font-normal text-muted">/sem</span>
          </p>
          <p className={`mt-1 text-xs ${avg >= weeklyGoal ? "text-accent" : "text-muted"}`}>
            {avg >= weeklyGoal ? "Dentro da meta" : "Abaixo da meta"}
          </p>
        </Card>
      </div>

      <SectionTitle aside="Últimas 12 semanas">Frequência</SectionTitle>
      <Card>
        <div className="relative flex h-28 items-end gap-1.5">
          <div
            className="pointer-events-none absolute inset-x-0 border-t border-dashed border-graphite"
            style={{ bottom: `${(weeklyGoal / maxCount) * 100}%` }}
            aria-hidden
          />
          {weeks.map((w, i) => (
            <div key={w.start} className="flex h-full flex-1 flex-col justify-end">
              <div
                className={`w-full rounded-[3px] ${i === weeks.length - 1 ? "bg-paper" : w.count >= weeklyGoal ? "bg-accent" : "bg-graphite"}`}
                style={{ height: `${Math.max((w.count / maxCount) * 100, w.count ? 6 : 2)}%` }}
                title={`${w.count} treinos`}
              />
            </div>
          ))}
        </div>
        <div className="mt-3 flex justify-between text-[11px] text-muted">
          <span>12 sem. atrás</span>
          <span>Linha tracejada: meta de {weeklyGoal}x</span>
          <span>Atual</span>
        </div>
      </Card>

      <SectionTitle>Presenças</SectionTitle>
      <div className="space-y-3">
        <MonthCalendar year={y} month={m} trained={trained} />
        <MonthCalendar year={prev.getUTCFullYear()} month={prev.getUTCMonth()} trained={trained} />
      </div>
      <p className="mt-4 px-1 text-[13px] leading-relaxed text-muted">
        As presenças vêm do check-in no Next Fit.
      </p>
    </>
  );
}
