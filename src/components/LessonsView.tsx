"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Bonuses } from "./Bonuses";
import { LessonsList } from "./LessonsList";
import { Program } from "./Program";

/** Aba Aulas: alterna entre o diário, o programa de 16 semanas e as posições bônus. */
export function LessonsView() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const ver = params.get("ver");
  const view = ver === "programa" || ver === "bonus" ? ver : "diario";
  const tabs = [
    { id: "diario", label: "Diário" },
    { id: "programa", label: "Programa" },
    { id: "bonus", label: "Bônus" },
  ] as const;

  return (
    <>
      <nav className="mb-6 grid grid-cols-3 gap-1 rounded-xl border border-line p-1" aria-label="Diário, programa ou bônus">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-current={view === t.id ? "page" : undefined}
            onClick={() => router.replace(t.id === "diario" ? pathname : `${pathname}?ver=${t.id}`, { scroll: false })}
            className={`rounded-lg py-2.5 text-[13px] transition-colors ${view === t.id ? "bg-paper font-medium text-ink" : "text-muted"}`}
          >
            {t.label}
          </button>
        ))}
      </nav>
      {view === "programa" ? <Program /> : view === "bonus" ? <Bonuses /> : <LessonsList />}
    </>
  );
}
