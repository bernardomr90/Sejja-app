"use client";

import Link from "next/link";
import { SectionTitle } from "./PageHeader";
import { formatLongDate } from "@/lib/dates";
import { useFavorites, useHydrated, useLessons, useNotes } from "@/lib/localStore";
import { allPositions, lessonHref } from "@/lib/positions";

export function Notebook() {
  const lessons = useLessons();
  const notes = useNotes();
  const favs = useFavorites();
  const hydrated = useHydrated();

  const withNotes = lessons.filter((l) => notes[l.id]);
  const favPositions = allPositions(lessons).filter((p) => favs.includes(p.id));

  if (!hydrated) return null;

  return (
    <>
      <SectionTitle aside={withNotes.length ? `${withNotes.length}` : undefined}>Anotações</SectionTitle>
      {withNotes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line p-6 text-center">
          <p className="text-[14px] leading-relaxed text-muted">
            Nenhuma anotação ainda. Abra uma aula e escreva o que quer lembrar.
          </p>
          <Link href="/aulas" className="mt-4 inline-block text-[14px] text-stone underline underline-offset-4">
            Ir para as aulas
          </Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {withNotes.map((l) => (
            <li key={l.id}>
              <Link href={lessonHref(l.id)} className="block rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-graphite">
                <p className="text-[12px] text-muted">{formatLongDate(l.date)}</p>
                <h3 className="mt-1 text-[15px] font-medium">{l.theme}</h3>
                <p className="mt-3 line-clamp-4 whitespace-pre-line text-[14px] leading-relaxed text-stone">{notes[l.id].text}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <SectionTitle aside={favPositions.length ? `${favPositions.length}` : undefined}>Posições salvas</SectionTitle>
      {favPositions.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line p-6 text-center text-[14px] leading-relaxed text-muted">
          Use o marcador nas posições para guardar aqui as que quer revisar.
        </p>
      ) : (
        <ul className="divide-y divide-line rounded-2xl border border-line">
          {favPositions.map((p) => (
            <li key={p.id}>
              <Link href={`/tecnicas#${p.id}`} className="flex items-center justify-between px-5 py-4">
                <span className="text-[15px] font-medium">{p.name}</span>
                <span className="text-[12px] text-muted">{p.category}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
