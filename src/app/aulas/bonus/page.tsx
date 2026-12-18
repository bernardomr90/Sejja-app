import type { Metadata } from "next";
import { Suspense } from "react";
import { BonusDetail } from "@/components/BonusDetail";

export const metadata: Metadata = { title: "Posição bônus" };

export default function BonusPage() {
  return (
    <Suspense fallback={null}>
      <BonusDetail />
    </Suspense>
  );
}
