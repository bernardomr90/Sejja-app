import type { Metadata } from "next";
import { LessonsList } from "@/components/LessonsList";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = { title: "Aulas" };

export default function LessonsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Diário de aulas"
        title="O que foi ensinado no tatame."
        subtitle="Faltou a uma aula? Encontre a data e veja o que perdeu."
      />
      <LessonsList />
    </>
  );
}
