"use client";

import { useRouter } from "next/navigation";
import { PageHeader, SectionTitle } from "@/components/PageHeader";
import { useSession } from "@/components/AuthProvider";
import { ExportContent } from "@/components/ContentTransfer";
import { isStaff } from "@/data/types";
import { academy } from "@/data/config";
import { isDemo, queryClient, signOut } from "@/lib/data";
import { demoReset } from "@/lib/demo";

export default function AccountPage() {
  const session = useSession();
  const router = useRouter();
  if (!session) return null;

  const rows = [
    { label: "Nome", value: session.name },
    { label: "E-mail", value: session.email },
    { label: "Perfil", value: { aluno: "Aluno", professor: "Professor", admin: "Professor" }[session.role] },
  ];

  return (
    <>
      <PageHeader eyebrow="Minha conta" title={session.name} />

      <dl className="divide-y divide-line rounded-2xl border border-line">
        {rows.map((r) => (
          <div key={r.label} className="flex justify-between gap-4 px-5 py-4">
            <dt className="text-[14px] text-muted">{r.label}</dt>
            <dd className="truncate text-[14px]">{r.value}</dd>
          </div>
        ))}
      </dl>

      <SectionTitle>Plano, presenças e graus</SectionTitle>
      <a
        href={academy.nextFitUrl}
        target="_blank"
        rel="noreferrer"
        className="flex items-center justify-between rounded-2xl border border-line px-5 py-4 transition-colors hover:border-graphite"
      >
        <span>
          <span className="block text-[15px] font-medium">Abrir o Next Fit</span>
          <span className="mt-0.5 block text-[13px] text-muted">Check-in, contrato, pagamento, presenças e graduação</span>
        </span>
        <span aria-hidden className="text-muted">↗</span>
      </a>

      {isDemo && isStaff(session) && (
        <>
          <SectionTitle>Conteúdo gravado</SectionTitle>
          <ExportContent />
        </>
      )}

      <SectionTitle>SEJJA</SectionTitle>
      <div className="rounded-2xl border border-line px-5 py-4 text-[14px] leading-relaxed text-stone">
        <p>{academy.address}</p>
        <p className="mt-1">{academy.instagram}</p>
      </div>

      <button
        type="button"
        onClick={() => {
          signOut().finally(() => router.replace("/entrar"));
        }}
        className="mt-10 w-full rounded-xl border border-line py-3.5 text-[15px] text-stone"
      >
        {isDemo ? "Sair e trocar de perfil" : "Sair"}
      </button>

      {isDemo && (
        <div className="mt-8 border-t border-line pt-6 text-center">
          <p className="text-[12px] leading-relaxed text-muted">Protótipo para demonstração. Os dados ficam só neste aparelho.</p>
          <button
            type="button"
            onClick={() => {
              if (!confirm("Apagar tudo o que foi feito na demonstração e voltar às aulas de exemplo?")) return;
              demoReset();
              queryClient.clear();
              router.replace("/entrar");
            }}
            className="mt-3 text-[13px] text-stone underline underline-offset-4"
          >
            Recomeçar demonstração
          </button>
        </div>
      )}
    </>
  );
}
