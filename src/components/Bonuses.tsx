"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useSession } from "./AuthProvider";
import { BonusForm } from "./BonusForm";
import { LockIcon } from "./ProgramWeekDetail";
import { ErrorBox, Loading } from "./States";
import { isStaff, type Bonus } from "@/data/types";
import { formatShortDate, nowInRio } from "@/lib/dates";
import { isBonusNew, isBonusOpen, useBonuses } from "@/lib/data";

export const bonusHref = (id: string) => `/aulas/bonus?id=${encodeURIComponent(id)}`;

/** "Liberado em 15/12" ou "Libera em 15/01, às 18:00" (horário do Rio). */
export function bonusWhen(b: Bonus) {
  const r = nowInRio(new Date(b.releaseAt));
  return isBonusOpen(b) ? `Liberado em ${formatShortDate(r.date)}` : `Libera em ${formatShortDate(r.date)}, às ${r.time}`;
}

/** Cartão do próximo bônus: sem nome nem data. */
export function BonusLock() {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-dashed border-line px-5 py-4">
      <LockIcon className="h-5 w-5 shrink-0 text-muted" />
      <div>
        <p className="text-[15px] font-medium">Posição bônus</p>
        <p className="mt-0.5 text-[13px] leading-relaxed text-muted">O próximo bônus aparece aqui quando for liberado.</p>
      </div>
    </div>
  );
}

/** Aulas > Bônus: posições extras lançadas pelo professor, salvas para sempre. */
export function Bonuses() {
  const user = useSession();
  const router = useRouter();
  const { data, isPending, error, refetch } = useBonuses();
  const [creating, setCreating] = useState(false);
  if (isPending) return <Loading />;
  if (error) return <ErrorBox error={error} retry={() => refetch()} />;

  const staff = isStaff(user);
  const list = data ?? [];

  return (
    <div className="space-y-6">
      <p className="text-[14px] leading-relaxed text-stone">
        Posições extras, fora do programa, liberadas de tempo em tempo. Ficam salvas aqui.
      </p>

      {staff &&
        (creating ? (
          <BonusForm onDone={(id) => router.push(bonusHref(id))} onCancel={() => setCreating(false)} />
        ) : (
          <button type="button" onClick={() => setCreating(true)} className="w-full rounded-xl bg-accent py-3.5 text-[15px] font-medium text-ink">
            Novo bônus
          </button>
        ))}

      {!staff && <BonusLock />}

      {list.length > 0 && (
        <ul className="divide-y divide-line border-y border-line">
          {list.map((b) => {
            const open = isBonusOpen(b);
            return (
              <li key={b.id}>
                <Link href={bonusHref(b.id)} className="flex items-center justify-between gap-3 py-4">
                  <div className="min-w-0">
                    <p className="text-[15px] font-medium">
                      {b.title}
                      {isBonusNew(b) && (
                        <span className="ml-2 rounded-full bg-accent px-2 py-0.5 align-middle text-[11px] font-medium text-ink">Novo</span>
                      )}
                    </p>
                    <p className={`mt-1 text-[12px] ${open ? "text-muted" : "text-accent"}`}>
                      {bonusWhen(b)}
                      {b.videos.length > 0 && " · vídeo"}
                    </p>
                  </div>
                  <span aria-hidden className="text-muted">
                    →
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
      {list.length === 0 && staff && <p className="text-center text-[14px] text-muted">Nenhum bônus ainda.</p>}
    </div>
  );
}
