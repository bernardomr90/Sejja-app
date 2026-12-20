import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { TechniqueLibrary } from "@/components/TechniqueLibrary";

export const metadata: Metadata = { title: "Técnicas" };

export default function TechniquesPage() {
  return (
    <>
      <PageHeader
        eyebrow="Método SEJJA"
        title="Biblioteca de técnicas."
        subtitle="Os fundamentos para quem está começando e as técnicas de cada ciclo, com os passos e as aulas em que apareceram."
      />
      <TechniqueLibrary />
    </>
  );
}
