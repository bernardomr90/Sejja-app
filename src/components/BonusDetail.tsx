"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useSession } from "./AuthProvider";
import { BonusForm } from "./BonusForm";
import { BonusLock, bonusWhen } from "./Bonuses";
import { LessonQuestions } from "./LessonQuestions";
import { PageHeader, SectionTitle } from "./PageHeader";
import { PositionDetail } from "./PositionDetail";
import { ErrorBox, Loading } from "./States";
import { VideoBlock } from "./VideoBlock";
import { isStaff } from "@/data/types";
import { deleteBonus, isBonusOpen, useBonuses } from "@/lib/data";

export function BonusDetail() {
  const id = useSearchParams().get("id");
  const user = useSession();
  const router = useRouter();
  const { data, isPending, error, refetch } = useBonuses();
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);

  if (isPending) return <Loading />;
  if (error) return <ErrorBox error={error} retry={() => refetch()} />;

  const bonus = data?.find((b) => b.id === id);
  const back = (
    <Link href="/aulas?ver=bonus" className="mt-10 inline-block text-[14px] text-muted underline underline-offset-4">
      Todos os bônus
    </Link>
  );

  // Para o aluno, um bônus fechado (ou inexistente) é só o cadeado.
  if (!bonus) {
    return (
      <>
        <PageHeader eyebrow="Bônus" title="Posição bônus" />
        <BonusLock />
        {back}
      </>
    );
  }

  const staff = isStaff(user);
  const positionName = Object.fromEntries(bonus.positions.map((p) => [p.id, p.name]));

  async function remove() {
    if (!window.confirm("Excluir este bônus? Os alunos deixam de vê-lo.")) return;
    setBusy(true);
    try {
      await deleteBonus(bonus!.id);
      router.replace("/aulas?ver=bonus");
    } catch (err) {
      window.alert((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader eyebrow={`Posição bônus · ${bonusWhen(bonus)}`} title={bonus.title} />

      {staff && !editing && (
        <div className="mb-8 rounded-2xl border border-line px-4 py-3 text-[13px] leading-relaxed">
          <p className="text-stone">
            {isBonusOpen(bonus) ? "Aberto para os alunos." : "Fechado para os alunos. Eles veem só \"Posição bônus\" com cadeado."}
          </p>
          <div className="mt-2 flex gap-4">
            <button type="button" onClick={() => setEditing(true)} className="font-medium text-accent">
              Editar
            </button>
            <button type="button" onClick={remove} disabled={busy} className="text-muted underline underline-offset-4">
              Excluir
            </button>
          </div>
        </div>
      )}

      {editing ? (
        <BonusForm initial={bonus} onDone={() => setEditing(false)} onCancel={() => setEditing(false)} />
      ) : (
        <>
          {bonus.videos.length > 0 && (
            <div className="space-y-5">
              {bonus.videos.map((v) => (
                <VideoBlock key={v.id} video={v} caption={v.positionId ? positionName[v.positionId] : undefined} />
              ))}
            </div>
          )}
          {bonus.summary && (
            <p className={`whitespace-pre-line text-[17px] leading-relaxed text-stone ${bonus.videos.length ? "mt-8" : ""}`}>
              {bonus.summary}
            </p>
          )}
          {bonus.positions.length > 0 && (
            <>
              <SectionTitle>Passo a passo</SectionTitle>
              <div className="space-y-3">
                {bonus.positions.map((p, i) => (
                  <PositionDetail key={p.id} position={p} index={bonus.positions.length > 1 ? i : undefined} />
                ))}
              </div>
            </>
          )}
          {(isBonusOpen(bonus) || staff) && (
            <>
              <SectionTitle>Dúvidas</SectionTitle>
              <LessonQuestions target={{ bonusId: bonus.id }} />
            </>
          )}
        </>
      )}
      {back}
    </>
  );
}
