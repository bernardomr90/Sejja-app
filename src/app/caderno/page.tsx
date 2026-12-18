import type { Metadata } from "next";
import { Notebook } from "@/components/Notebook";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = { title: "Caderno" };

export default function NotebookPage() {
  return (
    <>
      <PageHeader
        eyebrow="Caderno"
        title="Suas anotações."
        subtitle="Suas dúvidas com as respostas, o que você escreveu em cada aula e as posições que salvou."
      />
      <Notebook />
    </>
  );
}
