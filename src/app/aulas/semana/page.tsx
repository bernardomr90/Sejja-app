import type { Metadata } from "next";
import { Suspense } from "react";
import { ProgramWeekDetail } from "@/components/ProgramWeekDetail";

export const metadata: Metadata = { title: "Semana do programa" };

export default function ProgramWeekPage() {
  return (
    <Suspense fallback={null}>
      <ProgramWeekDetail />
    </Suspense>
  );
}
