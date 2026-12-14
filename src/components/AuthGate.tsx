"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { Symbol } from "./Logo";
import { useAuth } from "./AuthProvider";
import { queryClient, signOut } from "@/lib/data";

const PUBLIC = ["/entrar"];

function Notice({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  return (
    <div className="pt-safe flex min-h-dvh flex-col justify-center pb-16">
      <Symbol className="h-10 w-auto self-start text-paper" />
      <h1 className="mt-10 text-[26px] font-semibold leading-[1.15] tracking-[-0.02em]">{title}</h1>
      <p className="mt-3 text-[15px] leading-relaxed text-stone">{text}</p>
      {children}
    </div>
  );
}

/** Sem login, manda para /entrar. Com login, /entrar volta para o início. */
export function AuthGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const auth = useAuth();
  const isPublic = PUBLIC.includes(pathname);

  useEffect(() => {
    if (auth.status === "signedOut" && !isPublic) router.replace("/entrar");
    if (auth.status === "signedIn" && isPublic) router.replace("/");
  }, [auth.status, isPublic, router]);

  switch (auth.status) {
    case "unconfigured":
      return (
        <Notice
          title="Configuração pendente."
          text="O app ainda não foi ligado ao banco de dados. Defina NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY na Vercel e publique de novo. O passo a passo está em supabase/README.md."
        />
      );
    case "loading":
      return null;
    case "error":
      return (
        <Notice title="Não foi possível carregar." text="Verifique a conexão com a internet e tente de novo.">
          <button
            type="button"
            onClick={() => queryClient.invalidateQueries({ queryKey: ["me"] })}
            className="mt-8 w-full rounded-xl bg-paper py-3.5 text-[15px] font-medium text-ink"
          >
            Tentar de novo
          </button>
        </Notice>
      );
    case "noAccess":
      return (
        <Notice
          title="Acesso não ativo."
          text={`O e-mail ${auth.email} não está na lista de alunos e professores da SEJJA. Fale com a recepção.`}
        >
          <button
            type="button"
            onClick={() => signOut()}
            className="mt-8 w-full rounded-xl border border-line py-3.5 text-[15px] text-stone"
          >
            Sair
          </button>
        </Notice>
      );
    case "signedOut":
      return isPublic ? <>{children}</> : null;
    case "signedIn":
      return isPublic ? null : <>{children}</>;
  }
}
