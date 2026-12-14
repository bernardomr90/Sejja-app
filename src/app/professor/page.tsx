import type { Metadata } from "next";
import { Belt, beltLabel } from "@/components/Belt";
import { PageHeader, SectionTitle } from "@/components/PageHeader";
import { atRiskStudents, riskCriteria } from "@/data/mock";
import type { RiskLevel } from "@/data/types";
import { formatShortDate } from "@/lib/dates";

export const metadata: Metadata = { title: "Professor" };

// Tons dessaturados para não competir com a paleta da marca.
const levelStyle: Record<RiskLevel, { dot: string; label: string }> = {
  vermelho: { dot: "#B5594E", label: "Vermelho" },
  laranja: { dot: "#C38E55", label: "Laranja" },
  amarelo: { dot: "#C8B872", label: "Amarelo" },
};

const order: RiskLevel[] = ["vermelho", "laranja", "amarelo"];

export default function ProfessorPage() {
  const sorted = [...atRiskStudents].sort(
    (a, b) => order.indexOf(a.level) - order.indexOf(b.level) || b.daysAway - a.daysAway,
  );

  return (
    <>
      <PageHeader
        eyebrow="Visão do professor"
        title="Quem pode sumir."
        subtitle="Alunos com sinais de afastamento. Um contato na hora certa resolve a maioria dos casos."
      />

      <div className="grid grid-cols-3 gap-2">
        {order.map((level) => {
          const count = atRiskStudents.filter((s) => s.level === level).length;
          return (
            <div key={level} className="rounded-2xl border border-line p-4">
              <span className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-muted">
                <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: levelStyle[level].dot }} />
                {levelStyle[level].label}
              </span>
              <p className="mt-3 text-3xl font-semibold tabular-nums tracking-[-0.02em]">{count}</p>
              <p className="mt-1 text-[11px] leading-snug text-muted">{riskCriteria[level]}</p>
            </div>
          );
        })}
      </div>

      <SectionTitle aside={`${sorted.length} alunos`}>Prioridade de contato</SectionTitle>
      <ul className="space-y-3">
        {sorted.map((s) => (
          <li key={s.id} className="rounded-2xl border border-line bg-surface p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="flex items-center gap-2 text-[16px] font-medium">
                  <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: levelStyle[s.level].dot }} aria-label={`Risco ${levelStyle[s.level].label}`} />
                  <span className="truncate">{s.name}</span>
                </p>
                <p className="mt-1 text-[13px] text-muted">
                  {beltLabel[s.belt]} · {s.degree}º grau
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-2xl font-semibold leading-none tabular-nums">{s.daysAway}</p>
                <p className="mt-1 text-[11px] text-muted">dias sem treinar</p>
              </div>
            </div>

            <div className="mt-4 w-24">
              <Belt belt={s.belt} degree={s.degree} size="sm" />
            </div>

            <p className="mt-4 text-[14px] leading-relaxed text-stone">{s.reason}</p>

            <div className="mt-4 border-t border-line pt-4">
              <p className="eyebrow mb-1.5">Ação sugerida</p>
              <p className="text-[14px] leading-relaxed text-paper">{s.suggestedAction}</p>
              <p className="mt-3 text-[12px] text-muted">
                Responsável: {s.owner}
                {s.lastClass ? ` · Último treino em ${formatShortDate(s.lastClass)}` : " · Ainda sem treino"}
              </p>
            </div>
          </li>
        ))}
      </ul>

      <p className="mt-6 px-1 text-[13px] leading-relaxed text-muted">
        Critérios do CRM de relacionamento, calculados a partir das presenças do Next Fit.
      </p>
    </>
  );
}
