import type { Metadata } from "next";
import { Belt, beltLabel } from "@/components/Belt";
import { Card } from "@/components/Card";
import { PageHeader, SectionTitle } from "@/components/PageHeader";
import { ProgressBar } from "@/components/ProgressBar";
import { degreeProgress, student } from "@/data/mock";

export const metadata: Metadata = { title: "Meu Grau" };

const ordinal = (n: number) => `${n}º grau`;

export default function DegreePage() {
  const { curriculum, classesAttended, classesRequired, nextDegree } = degreeProgress;
  const allItems = curriculum.flatMap((m) => m.items);
  const doneItems = allItems.filter((i) => i.done).length;

  // Progresso combina currículo e aulas, com peso igual.
  const pct = Math.round(
    ((doneItems / allItems.length) * 0.5 + Math.min(classesAttended / classesRequired, 1) * 0.5) * 100,
  );

  return (
    <>
      <PageHeader eyebrow="Meu Grau" title={`${beltLabel[student.belt]}, ${ordinal(student.degree)}`} />

      <Card padding="p-6">
        <Belt belt={student.belt} degree={student.degree} />
        <div className="mt-8 flex items-end justify-between">
          <div>
            <p className="eyebrow">Rumo ao</p>
            <p className="mt-1 text-2xl font-semibold tracking-[-0.02em]">{ordinal(nextDegree)}</p>
          </div>
          <p className="text-[44px] font-semibold leading-none tracking-[-0.04em] text-accent tabular-nums">
            {pct}
            <span className="text-xl text-muted">%</span>
          </p>
        </div>
        <div className="mt-5">
          <ProgressBar value={pct} max={100} label={`Progresso até o ${ordinal(nextDegree)}`} />
        </div>
        <dl className="mt-6 grid grid-cols-2 gap-3 border-t border-line pt-5">
          <div>
            <dt className="text-[13px] text-muted">Currículo</dt>
            <dd className="mt-1 text-lg font-medium tabular-nums">
              {doneItems}
              <span className="text-muted">/{allItems.length}</span>
            </dd>
          </div>
          <div>
            <dt className="text-[13px] text-muted">Aulas no grau</dt>
            <dd className="mt-1 text-lg font-medium tabular-nums">
              {classesAttended}
              <span className="text-muted">/{classesRequired}</span>
            </dd>
          </div>
        </dl>
      </Card>

      <p className="mt-4 px-1 text-[13px] leading-relaxed text-muted">
        A graduação é decidida pelo professor. O checklist é uma referência do que o Método Raiz espera nesta etapa.
      </p>

      <SectionTitle aside={`${doneItems} de ${allItems.length}`}>Método Raiz</SectionTitle>
      <div className="space-y-3">
        {curriculum.map((module, idx) => {
          const done = module.items.filter((i) => i.done).length;
          return (
            <Card key={module.id} padding="p-0">
              <div className="flex items-baseline justify-between px-5 pb-3 pt-5">
                <h3 className="text-[15px] font-medium">
                  <span className="mr-3 text-muted tabular-nums">{String(idx + 1).padStart(2, "0")}</span>
                  {module.title}
                </h3>
                <span className="text-xs tabular-nums text-muted">
                  {done}/{module.items.length}
                </span>
              </div>
              <ul className="border-t border-line">
                {module.items.map((item) => (
                  <li key={item.id} className="flex items-center gap-3 border-b border-line px-5 py-3.5 last:border-b-0">
                    <span
                      aria-hidden
                      className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[4px] border ${
                        item.done ? "border-accent bg-accent text-ink" : "border-graphite"
                      }`}
                    >
                      {item.done && (
                        <svg viewBox="0 0 12 12" className="h-2.5 w-2.5" fill="none" stroke="currentColor" strokeWidth={2}>
                          <path d="m2.5 6.2 2.3 2.3 4.7-4.8" />
                        </svg>
                      )}
                    </span>
                    <span className={`text-[14px] leading-snug ${item.done ? "text-stone" : "text-paper"}`}>
                      {item.title}
                      <span className="sr-only">{item.done ? " (concluído)" : " (pendente)"}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          );
        })}
      </div>
    </>
  );
}
