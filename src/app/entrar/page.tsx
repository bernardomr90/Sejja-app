"use client";

import { useState } from "react";
import { Symbol } from "@/components/Logo";
import { academy, coaches, student } from "@/data/mock";
import type { Role } from "@/data/types";
import { signIn } from "@/lib/localStore";

export default function SignInPage() {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("aluno");
  const [sent, setSent] = useState(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return;
    setSent(true);
  }

  function openLink() {
    signIn({
      email: email.trim().toLowerCase(),
      name: role === "professor" ? coaches[0] : student.firstName,
      role,
    });
  }

  return (
    <div className="pt-safe flex min-h-dvh flex-col pb-10">
      <div className="mt-16 flex flex-1 flex-col">
        <Symbol className="h-12 w-auto self-start text-paper" />
        <p className="mt-6 text-[13px] font-semibold tracking-[0.42em]">SEJJA</p>
        <h1 className="mt-14 text-[34px] font-semibold leading-[1.08] tracking-[-0.02em]">
          O que você aprendeu, aula a aula.
        </h1>
        <p className="mt-4 text-[15px] leading-relaxed text-stone">
          Acesso exclusivo para alunos e professores da SEJJA. Use o e-mail cadastrado no Next Fit.
        </p>

        {!sent ? (
          <form onSubmit={submit} className="mt-10 space-y-3">
            <div className="grid grid-cols-2 gap-1 rounded-xl border border-line p-1" role="radiogroup" aria-label="Perfil">
              {(["aluno", "professor"] as Role[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  role="radio"
                  aria-checked={role === r}
                  onClick={() => setRole(r)}
                  className={`rounded-lg py-2.5 text-[14px] transition-colors ${role === r ? "bg-paper font-medium text-ink" : "text-muted"}`}
                >
                  {r === "aluno" ? "Sou aluno" : "Sou professor"}
                </button>
              ))}
            </div>
            <label className="block">
              <span className="sr-only">E-mail</span>
              <input
                type="email"
                inputMode="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu@email.com"
                className="w-full rounded-xl border border-line bg-surface px-4 py-3.5 text-[16px] text-paper placeholder:text-muted focus:border-graphite focus:outline-none"
              />
            </label>
            <button type="submit" className="w-full rounded-xl bg-accent py-3.5 text-[15px] font-medium text-ink">
              Receber link de acesso
            </button>
            <p className="pt-1 text-center text-[12px] text-muted">Sem senha. Enviamos um link para o seu e-mail.</p>
          </form>
        ) : (
          <div className="mt-10 rounded-2xl border border-line bg-surface p-6">
            <p className="eyebrow">Verifique seu e-mail</p>
            <p className="mt-3 text-[15px] leading-relaxed">
              Enviamos um link de acesso para <span className="font-medium">{email.trim()}</span>. Abra o e-mail neste
              celular e toque no link para entrar.
            </p>
            <button
              type="button"
              onClick={openLink}
              className="mt-6 w-full rounded-xl bg-paper py-3.5 text-[15px] font-medium text-ink"
            >
              Abrir o link (demonstração)
            </button>
            <button type="button" onClick={() => setSent(false)} className="mt-3 w-full py-2 text-[13px] text-muted underline underline-offset-4">
              Usar outro e-mail
            </button>
          </div>
        )}
      </div>

      <p className="mt-10 text-center text-[11px] leading-relaxed text-muted">
        Protótipo: nenhum e-mail é enviado e qualquer endereço entra.
        <br />
        {academy.address}
      </p>
    </div>
  );
}
