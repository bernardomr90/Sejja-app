import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { TechniqueLibrary } from "@/components/TechniqueLibrary";

export const metadata: Metadata = { title: "Técnicas" };

export default function TechniquesPage() {
  return (
    <>
      <PageHeader
        eyebrow="Método Raiz"
        title="Biblioteca de técnicas."
        subtitle="Cada posição ensinada, com os passos e as aulas em que apareceu."
      />
      <TechniqueLibrary />
    </>
  );
}
