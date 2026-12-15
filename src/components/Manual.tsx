import type { ReactNode } from "react";
import { codePrinciples } from "@/data/config";
import { manualPending, manualSections } from "@/data/manual";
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

export function Manual() {
  return (
    <div className="space-y-3">
      <Section title="Código SEJJA" summary="Os princípios da casa, sempre no formato Seja.">
        <ul className="space-y-5">
          {codePrinciples.map((p) => (
            <li key={p.title}>
              <p className="text-[15px] font-medium text-accent">{p.title}</p>
              <p className="mt-1 text-[15px] leading-relaxed text-stone">{p.text}</p>
            </li>
          ))}
        </ul>
      </Section>
      {manualSections.map((s) => (
        <Section key={s.id} title={s.title} summary={s.summary}>
          {s.component === "graduation" ? (
            <Graduation />
          ) : s.body?.length ? (
            <div className="space-y-3">
              {s.body.map((para, i) => (
                <p key={i} className="text-[15px] leading-relaxed text-stone">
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
