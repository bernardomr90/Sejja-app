import type { Metadata } from "next";
import { Manual } from "@/components/Manual";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = { title: "Manual" };

export default function ManualPage() {
  return (
    <>
      <PageHeader
        eyebrow="Manual"
        title="Manual do aluno."
        subtitle="Os princípios da casa, as regras do tatame e como funciona a graduação."
      />
      <Manual />
    </>
  );
}
