import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/PageHeader";
import { ProfessorPanel } from "@/components/ProfessorPanel";

export const metadata: Metadata = { title: "Professor" };

export default function ProfessorPage() {
  return (
    <>
      <PageHeader
        eyebrow="Visão do professor"
        title="Área do professor."
        subtitle="Registre o que foi ensinado, responda às dúvidas e acompanhe a pesquisa."
      />
      <Suspense>
        <ProfessorPanel />
      </Suspense>
    </>
  );
}
