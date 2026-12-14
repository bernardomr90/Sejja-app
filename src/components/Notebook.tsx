"use client";

import Link from "next/link";
import { SectionTitle } from "./PageHeader";
import { Empty, ErrorBox, Loading } from "./States";
import { formatLongDate } from "@/lib/dates";
import { useFavorites, useLessons, useNotes, usePositions } from "@/lib/data";
import { lessonHref } from "@/lib/positions";

export function Notebook() {
  const lessons = useLessons();
  const notes = useNotes();
  const positions = usePositions();
  const favs = useFavorites();

  if (lessons.isPending || notes.isPending || positions.isPending) return <Loading />;
  const error = lessons.error ?? notes.error ?? positions.error;
  if (error)
    return (
      <ErrorBox
        error={error}
        retry={() => {
          lessons.refetch();
          notes.refetch();
          positions.refetch();
        }}
      />
    );

  const noteMap = notes.data ?? {};
  const withNotes = (lessons.data ?? [])
    .filter((l) => noteMap[l.id])
    .sort((a, b) => noteMap[b.id].updatedAt.localeCompare(noteMap[a.id].updatedAt));
  const favPositions = (positions.data ?? []).filter((p) => favs.includes(p.id));

  return (
    <>
      <SectionTitle aside={withNotes.length ? `${withNotes.length}` : undefined}>Anotações</SectionTitle>
      {withNotes.length === 0 ? (
        <Empty>
          Nenhuma anotação ainda. Abra uma aula e escreva o que quer lembrar.
          <Link href="/aulas" className="mt-4 block text-stone underline underline-offset-4">
            Ir para as aulas
          </Link>
        </Empty>
      ) : (
        <ul className="space-y-3">
          {withNotes.map((l) => (
            <li key={l.id}>
              <Link href={lessonHref(l.id)} className="block rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-graphite">
                {l.sessions[0] && <p className="text-[12px] text-muted">{formatLongDate(l.sessions[0].date)}</p>}
                <h3 className="mt-1 text-[15px] font-medium">{l.theme}</h3>
                <p className="mt-3 line-clamp-4 whitespace-pre-line text-[14px] leading-relaxed text-stone">{noteMap[l.id].text}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <SectionTitle aside={favPositions.length ? `${favPositions.length}` : undefined}>Posições salvas</SectionTitle>
      {favPositions.length === 0 ? (
        <Empty>Use o marcador nas posições para guardar aqui as que quer revisar.</Empty>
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
