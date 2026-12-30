"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { Symbol } from "./Logo";
import { useAuth } from "./AuthProvider";
import { queryClient, signOut } from "@/lib/data";

const PUBLIC = ["/entrar"];

/** Endereço pedido antes do login (ex.: o link da aula no WhatsApp), para voltar a ele depois. */
const BACK_KEY = "sejja.volta";

function rememberTarget() {
  const target = window.location.pathname + window.location.search;
  // Só caminhos internos; nunca outro site.
  if (target.startsWith("/") && !target.startsWith("//") && target !== "/") sessionStorage.setItem(BACK_KEY, target);
}

function takeTarget(): string {
  const target = sessionStorage.getItem(BACK_KEY);
  sessionStorage.removeItem(BACK_KEY);
  return target && target.startsWith("/") && !target.startsWith("//") && !target.startsWith("/entrar") ? target : "/";
}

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

/** Sem login, manda para /entrar. Com login, /entrar volta para a página pedida ou para o início. */
export function AuthGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const auth = useAuth();
  const isPublic = PUBLIC.includes(pathname);

  useEffect(() => {
    if (auth.status === "signedOut" && !isPublic) {
      rememberTarget();
      router.replace("/entrar");
    }
    if (auth.status === "signedIn" && isPublic) router.replace(takeTarget());
  }, [auth.status, isPublic, router]);

  switch (auth.status) {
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
