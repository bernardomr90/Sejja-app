"use client";

import Link from "next/link";
import { bonusHref } from "./Bonuses";
import { Card } from "./Card";
import { SectionTitle } from "./PageHeader";
import { isBonusNew, useBonuses } from "@/lib/data";

/** Início: o bônus liberado nos últimos 7 dias, se houver. */
export function NewBonus() {
  const latest = (useBonuses().data ?? []).find((b) => isBonusNew(b));
  if (!latest) return null;
  return (
    <>
      <SectionTitle aside="Novo">Posição bônus</SectionTitle>
      <Card padding="p-0">
        <Link href={bonusHref(latest.id)} className="flex items-center justify-between gap-3 p-5">
          <div className="min-w-0">
            <p className="text-[17px] font-medium leading-snug">{latest.title}</p>
            {latest.summary && <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-stone">{latest.summary}</p>}
          </div>
          <span aria-hidden className="text-muted">
            →
          </span>
        </Link>
      </Card>
    </>
  );
}
