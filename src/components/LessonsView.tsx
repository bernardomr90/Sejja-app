"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { LessonsList } from "./LessonsList";
import { Program } from "./Program";

/** Aba Aulas: alterna entre o diário e o programa de 16 semanas. */
export function LessonsView() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const view = params.get("ver") === "programa" ? "programa" : "diario";
  const tabs = [
    { id: "diario", label: "Diário" },
    { id: "programa", label: "Programa" },
  ] as const;

  return (
    <>
      <nav className="mb-6 grid grid-cols-2 gap-1 rounded-xl border border-line p-1" aria-label="Diário ou programa">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-current={view === t.id ? "page" : undefined}
            onClick={() => router.replace(t.id === "diario" ? pathname : `${pathname}?ver=programa`, { scroll: false })}
            className={`rounded-lg py-2.5 text-[13px] transition-colors ${view === t.id ? "bg-paper font-medium text-ink" : "text-muted"}`}
          >
            {t.label}
          </button>
        ))}
      </nav>
      {view === "programa" ? <Program /> : <LessonsList />}
    </>
  );
}
