import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { ProfessorPanel } from "@/components/ProfessorPanel";

export const metadata: Metadata = { title: "Professor" };

export default function ProfessorPage() {
  return (
    <>
      <PageHeader
        eyebrow="Visão do professor"
        title="Registre o que foi ensinado."
        subtitle="Posições, explicação e vídeo. A aula aparece no diário de todos os alunos."
      />
      <ProfessorPanel />
    </>
  );
}
