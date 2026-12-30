"use client";

import Link from "next/link";
import { useState } from "react";
import { FundamentalForm } from "./FundamentalForm";
import { Empty, ErrorBox, Loading } from "./States";
import type { Fundamental } from "@/data/types";
import { useFundamentals } from "@/lib/data";

/** Gravado quando tem passo a passo, erros comuns ou vídeo. */
const recorded = (f: Fundamental) =>
  f.position.steps.length > 0 || f.position.commonMistakes.length > 0 || !!f.videoUrl;

/**
 * Professor > Aulas > Gravar fundamento: a lista dos Fundamentos, com o que falta gravar.
 * Usa o mesmo formulário de Técnicas > Fundamentos.
 */
export function FundamentalsAdmin({ onBack }: { onBack: () => void }) {
  const funds = useFundamentals();
  // null = lista; "novo" = novo fundamento; senão, o id da posição em edição.
  const [editing, setEditing] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);

  const list = [...(funds.data ?? [])].sort((a, b) => a.ord - b.ord);
  const missing = list.filter((f) => !recorded(f)).length;

  if (editing) {
    const initial = editing === "novo" ? undefined : list.find((f) => f.position.id === editing);
    return (
      <FundamentalForm
        key={editing}
        initial={initial}
        onDone={() => {
          setSaved(initial ? initial.position.name : "Novo fundamento");
          setEditing(null);
          window.scrollTo({ top: 0 });
        }}
        onCancel={() => setEditing(null)}
      />
    );
  }

  return (
    <div>
      <button type="button" onClick={onBack} className="text-[13px] text-stone underline underline-offset-4">
        Voltar
      </button>
      <p className="eyebrow mb-1 mt-5">Gravar fundamento</p>
      <p className="text-[13px] leading-relaxed text-muted">
        As posições básicas para o aluno novo, em ordem. Toque em uma para gravar o passo a passo, os erros comuns e o vídeo.
      </p>

      {saved && (
        <p className="mt-4 rounded-xl border border-line px-4 py-3 text-[13px] text-stone">
          <span className="text-accent">Salvo:</span> {saved}.{" "}
          <Link href="/tecnicas" className="underline underline-offset-4">
            Ver em Técnicas
          </Link>
        </p>
      )}

      <div className="mb-3 mt-6 flex items-baseline justify-between">
        <h2 className="eyebrow">Fundamentos</h2>
        {list.length > 0 && <span className="text-xs text-muted">{missing === 0 ? "Todos gravados" : `${missing} para gravar`}</span>}
      </div>
      {funds.isPending ? (
        <Loading />
      ) : funds.error ? (
        <ErrorBox error={funds.error} retry={() => funds.refetch()} />
      ) : list.length === 0 ? (
        <Empty>Nenhum fundamento cadastrado.</Empty>
      ) : (
        <ol className="divide-y divide-line rounded-2xl border border-line">
          {list.map((f, i) => (
            <li key={f.position.id}>
              <button
                type="button"
                onClick={() => {
                  setSaved(null);
                  setEditing(f.position.id);
                }}
                className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
              >
                <span className="flex items-baseline gap-3 text-[15px] font-medium">
                  <span className="w-5 text-[12px] tabular-nums text-accent">{String(i + 1).padStart(2, "0")}</span>
                  {f.position.name}
                </span>
                <span className={`shrink-0 text-[12px] ${recorded(f) ? "text-accent" : "text-muted"}`}>
                  {recorded(f) ? (f.videoUrl ? "Gravado · vídeo" : "Gravado") : "Falta gravar"}
                </span>
              </button>
            </li>
          ))}
        </ol>
      )}

      <button
        type="button"
        onClick={() => {
          setSaved(null);
          setEditing("novo");
        }}
        className="mt-4 w-full rounded-xl border border-line py-3 text-[14px] text-stone"
      >
        Novo fundamento
      </button>
    </div>
  );
}
