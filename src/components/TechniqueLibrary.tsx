"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PositionDetail } from "./PositionDetail";
import { categories } from "@/data/mock";
import { formatShortDate } from "@/lib/dates";
import { useFavorites, useLessons } from "@/lib/localStore";
import { allPositions, lessonHref } from "@/lib/positions";

export function TechniqueLibrary() {
  const lessons = useLessons();
  const favs = useFavorites();
  const [onlyFavs, setOnlyFavs] = useState(false);

  // Link vindo do Caderno (/tecnicas#id): abre e rola até a posição.
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    const el = id ? document.getElementById(id) : null;
    if (el instanceof HTMLDetailsElement) {
      el.open = true;
      el.scrollIntoView({ block: "start" });
    }
  }, []);

  const list = allPositions(lessons).filter((p) => !onlyFavs || favs.includes(p.id));

  return (
    <>
      <div className="flex gap-2">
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
          Nenhuma favorita ainda. Toque no marcador de uma posição para salvá-la aqui.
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
                const seenIn = lessons.filter((l) => l.positionIds.includes(p.id));
                return (
                  <details key={p.id} id={p.id} className="group">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 [&::-webkit-details-marker]:hidden">
                      <span className="text-[15px] font-medium">
                        {p.name}
                        {favs.includes(p.id) && <span className="ml-2 inline-block h-1.5 w-1.5 rounded-full bg-accent align-middle" />}
                      </span>
                      <span className="flex items-center gap-3 text-[12px] text-muted">
                        {seenIn.length} {seenIn.length === 1 ? "aula" : "aulas"}
                        <svg viewBox="0 0 12 12" className="h-3 w-3 transition-transform group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth={1.5}>
                          <path d="m3 4.5 3 3 3-3" />
                        </svg>
                      </span>
                    </summary>
                    <div className="px-3 pb-4">
                      <PositionDetail position={p} />
                      {seenIn.length > 0 && (
                        <div className="mt-3 px-2">
                          <p className="eyebrow mb-2">Aparece em</p>
                          <ul className="space-y-1.5">
                            {seenIn.map((l) => (
                              <li key={l.id}>
                                <Link href={lessonHref(l.id)} className="flex justify-between gap-3 text-[14px] text-stone hover:text-paper">
                                  <span>
                                    {l.theme}
                                    {l.videos.length > 0 && <span className="ml-2 text-[11px] uppercase tracking-[0.12em] text-accent">vídeo</span>}
                                  </span>
                                  <span className="shrink-0 tabular-nums text-muted">{formatShortDate(l.date)}</span>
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
