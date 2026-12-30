"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSession } from "./AuthProvider";
import { FundamentalForm } from "./FundamentalForm";
import { PositionDetail } from "./PositionDetail";
import { VideoBlock } from "./VideoBlock";
import { Empty, ErrorBox, Loading } from "./States";
import { categories } from "@/data/config";
import { formatShortDate } from "@/lib/dates";
import { isStaff, type Fundamental } from "@/data/types";
import { useBonuses, useFavorites, useFundamentals, useLessons, usePositions, useProgramLessons } from "@/lib/data";
import { bonusHref } from "./Bonuses";
import { programBlocks } from "@/data/program";
import { weekHref } from "./ProgramWeekDetail";
import { lessonHref } from "@/lib/positions";

const norm = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

/**
 * Biblioteca do Método SEJJA, em duas partes: os Fundamentos (posições básicas fixas, para o
 * aluno novo) e as técnicas do ciclo (as posições das aulas do programa, do diário e dos bônus).
 */
export function TechniqueLibrary() {
  const positions = usePositions();
  const fundamentals = useFundamentals();
  const lessons = useLessons();
  const program = useProgramLessons();
  const bonuses = useBonuses();
  const favs = useFavorites();
  const user = useSession();
  const [tab, setTab] = useState<"fundamentos" | "ciclo">("fundamentos");
  const [onlyFavs, setOnlyFavs] = useState(false);
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<string | null>(null);

  const ready = !positions.isPending && !fundamentals.isPending && !lessons.isPending && !program.isPending && !bonuses.isPending;

  // Link vindo do Caderno (/tecnicas#id): escolhe a aba, abre e rola até a posição.
  useEffect(() => {
    if (!ready) return;
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;
    const isFund = (fundamentals.data ?? []).some((f) => f.position.id === id);
    setTab(isFund ? "fundamentos" : "ciclo");
    requestAnimationFrame(() => {
      const el = document.getElementById(id);
      if (el instanceof HTMLDetailsElement) {
        el.open = true;
        el.scrollIntoView({ block: "start" });
      }
    });
  }, [ready, fundamentals.data]);

  if (!ready) return <Loading />;
  const error = positions.error ?? fundamentals.error ?? lessons.error;
  if (error)
    return (
      <ErrorBox
        error={error}
        retry={() => {
          positions.refetch();
          fundamentals.refetch();
          lessons.refetch();
        }}
      />
    );

  const staff = isStaff(user);
  const funds = fundamentals.data ?? [];
  const fundIds = new Set(funds.map((f) => f.position.id));
  const q = norm(query.trim());
  const matches = (id: string, name: string) => (!onlyFavs || favs.includes(id)) && (!q || norm(name).includes(q));
  const fundList = funds.filter((f) => matches(f.position.id, f.position.name));
  const list = (positions.data ?? []).filter((p) => !fundIds.has(p.id) && matches(p.id, p.name));
  const allLessons = lessons.data ?? [];
  const programLessons = Object.values(program.data ?? {});
  const themeOf = Object.fromEntries(programBlocks.flatMap((b) => b.weeks).map((w) => [w.n, w.theme]));

  return (
    <>
      <nav className="mb-5 grid grid-cols-2 gap-1 rounded-xl border border-line p-1" aria-label="Fundamentos ou técnicas do ciclo">
        {(
          [
            { id: "fundamentos", label: "Fundamentos" },
            { id: "ciclo", label: "Do ciclo" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            aria-current={tab === t.id ? "page" : undefined}
            onClick={() => setTab(t.id)}
            className={`rounded-lg py-2.5 text-[13px] transition-colors ${tab === t.id ? "bg-paper font-medium text-ink" : "text-muted"}`}
          >
            {t.label}
          </button>
        ))}
      </nav>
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

      {tab === "fundamentos" ? (
        <Fundamentals
          list={fundList}
          total={funds.length}
          staff={staff}
          favs={favs}
          onlyFavs={onlyFavs}
          editing={editing}
          setEditing={setEditing}
        />
      ) : (positions.data ?? []).every((p) => fundIds.has(p.id)) ? (
        <div className="mt-8">
          <Empty>
            As técnicas do ciclo entram aqui quando cada aula abre: as posições do programa, do diário e dos bônus, com o
            passo a passo e onde apareceram.
          </Empty>
        </div>
      ) : (
        <>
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
                    const inWeeks = programLessons
                      .filter((w) => w.positions.some((x) => x.id === p.id))
                      .sort((a, b) => b.cycle - a.cycle || a.week - b.week || a.aula - b.aula);
                    return (
                      <details key={p.id} id={p.id} className="group">
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 [&::-webkit-details-marker]:hidden">
                          <span className="text-[15px] font-medium">
                            {p.name}
                            {favs.includes(p.id) && <span className="ml-2 inline-block h-1.5 w-1.5 rounded-full bg-accent align-middle" />}
                          </span>
                          <span className="flex items-center gap-3 text-[12px] text-muted">
                            {seenIn.length === 0 && inWeeks.length > 0
                              ? `Semana ${String(inWeeks[0].week).padStart(2, "0")} · Aula ${inWeeks[0].aula}`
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
                                  <li key={`w${w.cycle}-${w.week}-${w.aula}`}>
                                    <Link
                                      href={`${weekHref(w.cycle, w.week)}#aula-${w.aula}`}
                                      className="flex justify-between gap-3 text-[14px] text-stone hover:text-paper"
                                    >
                                      <span>{w.title || themeOf[w.week]}</span>
                                      <span className="shrink-0 tabular-nums text-muted">
                                        Ciclo {w.cycle} · Semana {String(w.week).padStart(2, "0")} · Aula {w.aula}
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
      )}
    </>
  );
}

/** Fundamentos: lista fixa e ordenada, sempre aberta. O professor edita e inclui novos. */
function Fundamentals({
  list,
  total,
  staff,
  favs,
  onlyFavs,
  editing,
  setEditing,
}: {
  list: Fundamental[];
  total: number;
  staff: boolean;
  favs: string[];
  onlyFavs: boolean;
  editing: string | null;
  setEditing: (id: string | null) => void;
}) {
  return (
    <section className="mt-8">
      <p className="mb-4 text-[13px] leading-relaxed text-muted">
        As posições básicas do Método SEJJA, para quem está começando. Ficam sempre abertas.
      </p>
      {staff && (
        <div className="mb-4 rounded-xl border border-line p-4">
          <p className="text-[13px] leading-relaxed text-stone">
            Para gravar o passo a passo e o vídeo, abra o fundamento e toque em <span className="text-paper">Editar fundamento</span>, ou
            use Professor &gt; Aulas &gt; Gravar fundamento.
          </p>
          {editing === "novo" ? (
            <div className="mt-3">
              <FundamentalForm onDone={() => setEditing(null)} />
            </div>
          ) : (
            <button type="button" onClick={() => setEditing("novo")} className="mt-3 text-[13px] font-medium text-accent">
              Novo fundamento
            </button>
          )}
        </div>
      )}
      {list.length === 0 ? (
        <p className="mt-10 text-center text-[14px] text-muted">
          {total === 0 ? "Nenhum fundamento cadastrado." : onlyFavs ? "Nenhum fundamento favorito." : "Nenhum fundamento encontrado."}
        </p>
      ) : (
        <ol className="divide-y divide-line rounded-2xl border border-line">
          {list.map((f, i) => {
            const p = f.position;
            const empty = p.steps.length === 0 && p.commonMistakes.length === 0 && !f.videoUrl;
            return (
              <li key={p.id}>
                <details id={p.id} className="group">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 [&::-webkit-details-marker]:hidden">
                    <span className="flex items-baseline gap-3 text-[15px] font-medium">
                      <span className="w-5 text-[12px] tabular-nums text-accent">{String(i + 1).padStart(2, "0")}</span>
                      {p.name}
                      {favs.includes(p.id) && <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent align-middle" />}
                    </span>
                    <span className="flex items-center gap-3 text-[12px] text-muted">
                      {f.videoUrl && <span className="uppercase tracking-[0.12em] text-accent">vídeo</span>}
                      <svg viewBox="0 0 12 12" className="h-3 w-3 transition-transform group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth={1.5}>
                        <path d="m3 4.5 3 3 3-3" />
                      </svg>
                    </span>
                  </summary>
                  <div className="space-y-3 px-3 pb-4">
                    {editing === p.id ? (
                      <FundamentalForm initial={f} onDone={() => setEditing(null)} />
                    ) : (
                      <>
                        {f.videoUrl && <VideoBlock video={{ id: `${p.id}-v`, title: p.name, src: f.videoUrl }} />}
                        <PositionDetail position={p} />
                        {empty && <p className="px-2 text-[13px] text-muted">Passo a passo e vídeo em preparação pelos professores.</p>}
                        {staff && (
                          <button type="button" onClick={() => setEditing(p.id)} className="px-2 text-[13px] font-medium text-accent">
                            Editar fundamento
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </details>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
