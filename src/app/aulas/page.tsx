import type { Metadata } from "next";
import { Suspense } from "react";
import { LessonsView } from "@/components/LessonsView";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = { title: "Aulas" };

export default function LessonsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Diário de aulas"
        title="O que foi ensinado no tatame."
        subtitle="Faltou a uma aula? Encontre a data e veja o que perdeu. No programa, o ciclo de 16 semanas do Método SEJJA."
      />
      <Suspense>
        <LessonsView />
      </Suspense>
    </>
  );
}
