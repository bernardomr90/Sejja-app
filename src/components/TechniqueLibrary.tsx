"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PositionDetail } from "./PositionDetail";
import { Empty, ErrorBox, Loading } from "./States";
import { categories } from "@/data/config";
import { formatShortDate } from "@/lib/dates";
import { useBonuses, useFavorites, useLessons, usePositions, useProgramContent } from "@/lib/data";
import { bonusHref } from "./Bonuses";
import { programBlocks } from "@/data/program";
import { weekHref } from "./ProgramWeekDetail";
import { lessonHref } from "@/lib/positions";

const norm = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

/** Biblioteca do Método Raiz: nasce das aulas registradas e cresce com elas. */
export function TechniqueLibrary() {
  const positions = usePositions();
  const lessons = useLessons();
  const program = useProgramContent();
  const bonuses = useBonuses();
  const favs = useFavorites();
  const [onlyFavs, setOnlyFavs] = useState(false);
  const [query, setQuery] = useState("");

  const ready = !positions.isPending && !lessons.isPending && !program.isPending && !bonuses.isPending;

  // Link vindo do Caderno (/tecnicas#id): abre e rola até a posição.
  useEffect(() => {
    if (!ready) return;
    const id = decodeURIComponent(window.location.hash.slice(1));
    const el = id ? document.getElementById(id) : null;
    if (el instanceof HTMLDetailsElement) {
      el.open = true;
      el.scrollIntoView({ block: "start" });
    }
  }, [ready]);

  if (!ready) return <Loading />;
  const error = positions.error ?? lessons.error;
  if (error)
    return (
      <ErrorBox
        error={error}
        retry={() => {
          positions.refetch();
          lessons.refetch();
        }}
      />
    );

  const all = positions.data ?? [];
  if (all.length === 0)
    return (
      <Empty>
        A biblioteca cresce com as aulas. Cada posição registrada pelo professor entra aqui, com o passo a passo e as aulas
        em que apareceu.
      </Empty>
    );

  const q = norm(query.trim());
  const list = all.filter((p) => (!onlyFavs || favs.includes(p.id)) && (!q || norm(p.name).includes(q)));
  const allLessons = lessons.data ?? [];
  const programWeeks = Object.values(program.data ?? {});
  const themeOf = Object.fromEntries(programBlocks.flatMap((b) => b.weeks).map((w) => [w.n, w.theme]));

  return (
    <>
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Buscar posição"
        aria-label="Buscar posição"
        className="w-full rounded-xl border border-line bg-surface px-4 py-3 text-[15px] text-paper placeholder:text-muted focus:border-graphite focus:outline-none"
      />
      <div className="mt-3 flex gap-2">
        {[
          { label: "Todas", value: false },
          { label: `Favoritas${favs.length ? ` (${favs.length})` : ""}`, value: true },
        ].map((o) => (
          <button
            key={o.label}
            type="button"
            onClick={() => setOnlyFavs(o.value)}
            className={`rounded-full border px-3.5 py-1.5 text-[13px] transition-colors ${
              onlyFavs === o.value ? "border-paper bg-paper text-ink" : "border-line text-stone hover:border-graphite"
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>

      {list.length === 0 && (
        <p className="mt-10 text-center text-[14px] text-muted">
          {onlyFavs ? "Nenhuma favorita ainda. Toque no marcador de uma posição para salvá-la aqui." : "Nenhuma posição encontrada."}
        </p>
      )}

      {categories.map((cat) => {
        const items = list.filter((p) => p.category === cat);
        if (items.length === 0) return null;
        return (
          <section key={cat} className="mt-8">
            <h2 className="eyebrow mb-3 flex justify-between">
              {cat}
              <span className="normal-case tracking-normal">{items.length}</span>
            </h2>
            <div className="divide-y divide-line rounded-2xl border border-line">
              {items.map((p) => {
                const seenIn = allLessons.filter((l) => l.positions.some((x) => x.id === p.id));
                const inBonus = (bonuses.data ?? []).filter((b) => b.positions.some((x) => x.id === p.id));
                const inWeeks = programWeeks
                  .filter((w) => w.positions.some((x) => x.id === p.id))
                  .sort((a, b) => b.cycle - a.cycle || a.week - b.week);
                return (
                  <details key={p.id} id={p.id} className="group">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 [&::-webkit-details-marker]:hidden">
                      <span className="text-[15px] font-medium">
                        {p.name}
                        {favs.includes(p.id) && <span className="ml-2 inline-block h-1.5 w-1.5 rounded-full bg-accent align-middle" />}
                      </span>
                      <span className="flex items-center gap-3 text-[12px] text-muted">
                        {seenIn.length === 0 && inWeeks.length > 0
                          ? `Semana ${String(inWeeks[0].week).padStart(2, "0")}`
                          : seenIn.length === 0 && inBonus.length > 0
                          ? "Bônus"
                          : `${seenIn.length} ${seenIn.length === 1 ? "aula" : "aulas"}`}
                        <svg viewBox="0 0 12 12" className="h-3 w-3 transition-transform group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth={1.5}>
                          <path d="m3 4.5 3 3 3-3" />
                        </svg>
                      </span>
                    </summary>
                    <div className="px-3 pb-4">
                      <PositionDetail position={p} />
                      {seenIn.length + inWeeks.length + inBonus.length > 0 && (
                        <div className="mt-3 px-2">
                          <p className="eyebrow mb-2">Aparece em</p>
                          <ul className="space-y-1.5">
                            {inBonus.map((b) => (
                              <li key={`b${b.id}`}>
                                <Link href={bonusHref(b.id)} className="flex justify-between gap-3 text-[14px] text-stone hover:text-paper">
                                  <span>{b.title}</span>
                                  <span className="shrink-0 text-muted">Posição bônus</span>
                                </Link>
                              </li>
                            ))}
                            {inWeeks.map((w) => (
                              <li key={`w${w.cycle}-${w.week}`}>
                                <Link href={weekHref(w.cycle, w.week)} className="flex justify-between gap-3 text-[14px] text-stone hover:text-paper">
                                  <span>{themeOf[w.week]}</span>
                                  <span className="shrink-0 tabular-nums text-muted">
                                    Ciclo {w.cycle} · Semana {String(w.week).padStart(2, "0")}
                                  </span>
                                </Link>
                              </li>
                            ))}
                            {seenIn.map((l) => (
                              <li key={l.id}>
                                <Link href={lessonHref(l.id)} className="flex justify-between gap-3 text-[14px] text-stone hover:text-paper">
                                  <span>
                                    {l.theme}
                                    {l.videos.length > 0 && <span className="ml-2 text-[11px] uppercase tracking-[0.12em] text-accent">vídeo</span>}
                                  </span>
                                  {l.sessions[0] && (
                                    <span className="shrink-0 tabular-nums text-muted">{formatShortDate(l.sessions[0].date)}</span>
                                  )}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </details>
                );
              })}
            </div>
          </section>
        );
      })}
    </>
  );
}
