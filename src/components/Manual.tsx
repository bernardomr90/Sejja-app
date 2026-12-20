import type { ReactNode } from "react";
import { manualPending, manualSections } from "@/data/manual";
import { CodeSejja } from "./CodeSejja";
import { Graduation } from "./Graduation";

function Section({ title, summary, children }: { title: string; summary: string; children: ReactNode }) {
  return (
    <details className="group rounded-2xl border border-line">
      <summary className="flex cursor-pointer list-none items-start justify-between gap-4 px-5 py-4 [&::-webkit-details-marker]:hidden">
        <div>
          <p className="text-[15px] font-medium">{title}</p>
          <p className="mt-1 text-[13px] leading-relaxed text-muted">{summary}</p>
        </div>
        <span aria-hidden className="mt-0.5 text-muted transition-transform group-open:rotate-45">+</span>
      </summary>
      <div className="border-t border-line px-5 py-4">{children}</div>
    </details>
  );
}

/** Regras numeradas em grupos; a numeração segue de um grupo para o outro. */
function Rules({ groups }: { groups: { group: string; items: string[] }[] }) {
  let n = 0;
  return (
    <div className="space-y-6">
      {groups.map((g) => (
        <div key={g.group}>
          <p className="eyebrow mb-3">{g.group}</p>
          <ol className="space-y-2.5">
            {g.items.map((item) => {
              n += 1;
              return (
                <li key={n} className="flex gap-3 text-[15px] leading-relaxed text-stone">
                  <span className="w-5 shrink-0 pt-px text-[12px] tabular-nums text-muted">{n}.</span>
                  {item}
                </li>
              );
            })}
          </ol>
        </div>
      ))}
    </div>
  );
}

export function Manual() {
  return (
    <div className="space-y-3">
      {manualSections.map((s) => (
        <Section key={s.id} title={s.title} summary={s.summary}>
          {s.component === "code" ? (
            <CodeSejja />
          ) : s.component === "graduation" ? (
            <Graduation />
          ) : s.rules?.length ? (
            <Rules groups={s.rules} />
          ) : s.body?.length ? (
            <div className="space-y-3">
              {s.body.map((para, i) => (
                <p key={i} className="text-[15px] leading-relaxed text-stone">
                  {para}
                </p>
              ))}
              {s.points?.length ? (
                <ul className="space-y-2.5 border-l-2 border-accent py-1 pl-4">
                  {s.points.map((pt) => (
                    <li key={pt.term} className="text-[15px] leading-relaxed text-stone">
                      <span className="font-medium text-paper">{pt.term}</span> {pt.text}
                    </li>
                  ))}
                </ul>
              ) : null}
              {s.closing?.map((para, i) => (
                <p key={`c${i}`} className="text-[15px] leading-relaxed text-stone">
                  {para}
                </p>
              ))}
            </div>
          ) : (
            <p className="text-[14px] text-muted">{manualPending}</p>
          )}
        </Section>
      ))}
    </div>
  );
}
