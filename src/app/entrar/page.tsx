"use client";

import { useEffect, useState } from "react";
import { Logotype, Symbol } from "@/components/Logo";
import { academy } from "@/data/config";
import type { Role } from "@/data/types";
import { isDemo, sendCode, verifyCode } from "@/lib/data";
import { demoSignIn } from "@/lib/demo";

const input =
  "w-full rounded-xl border border-line bg-surface px-4 py-3.5 text-[16px] text-paper placeholder:text-muted focus:border-graphite focus:outline-none";

/** Aberto como app instalado (Tela de Início), e não no navegador. */
function isInstalledApp(): boolean {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

/**
 * No iPhone, link (ex.: do WhatsApp) sempre abre no navegador, que não compartilha o login com o
 * app instalado. Aqui o aluno entende isso e pode voltar ao app pelo ícone.
 */
function InstalledHint() {
  const [show, setShow] = useState(false);
  useEffect(() => setShow(!isInstalledApp()), []);
  if (!show) return null;
  return (
    <p className="mt-10 rounded-xl border border-line px-4 py-3 text-[13px] leading-relaxed text-stone">
      <span className="text-paper">Já instalou o app?</span> Feche esta página e abra pelo ícone SEJJA na tela de início: lá
      você já está conectado.
    </p>
  );
}

export default function SignInPage() {
  return isDemo ? <DemoSignIn /> : <CodeSignIn />;
}

function Brand({ children }: { children: React.ReactNode }) {
  return (
    <div className="pt-safe flex min-h-dvh flex-col pb-10">
      <div className="mt-16 flex flex-1 flex-col">
        <Symbol className="h-12 w-auto self-start text-paper" />
        <Logotype className="mt-6 h-[14px] w-auto self-start text-paper" />
        <InstalledHint />
        <h1 className="mt-10 text-[34px] font-semibold leading-[1.08] tracking-[-0.02em]">
          O que você aprendeu, aula a aula.
        </h1>
        {children}
      </div>
      <p className="mt-10 text-center text-[11px] leading-relaxed text-muted">{academy.address}</p>
    </div>
  );
}

const PROFILES: { value: Role; label: string }[] = [
  { value: "aluno", label: "Aluno" },
  // Na demonstração o professor entra com todas as funções (inclusive Acessos).
  { value: "admin", label: "Professor" },
];

/** Protótipo para demonstração: entrada sem código, com escolha de perfil. */
function DemoSignIn() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("aluno");
  const [error, setError] = useState<string | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setError("Informe seu nome.");
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError("Informe um e-mail válido.");
    demoSignIn(name.trim(), email.trim().toLowerCase(), role);
  }

  return (
    <Brand>
      <p className="mt-4 text-[15px] leading-relaxed text-stone">
        Protótipo para demonstração. Escolha um perfil para ver o app como aluno ou como professor.
      </p>
      <form onSubmit={submit} className="mt-10 space-y-3" noValidate>
        <div className="grid grid-cols-2 gap-1 rounded-xl border border-line p-1" role="radiogroup" aria-label="Perfil">
          {PROFILES.map((p) => (
            <button
              key={p.value}
              type="button"
              role="radio"
              aria-checked={role === p.value}
              onClick={() => setRole(p.value)}
              className={`rounded-lg py-2.5 text-[13px] transition-colors ${role === p.value ? "bg-paper font-medium text-ink" : "text-muted"}`}
            >
              {p.label}
            </button>
          ))}
        </div>
        <input
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setError(null);
          }}
          placeholder="Seu nome"
          aria-label="Nome"
          autoComplete="name"
          className={input}
        />
        <input
          type="email"
          inputMode="email"
          autoCapitalize="none"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setError(null);
          }}
          placeholder="seu@email.com"
          aria-label="E-mail"
          className={input}
        />
        <button type="submit" className="w-full rounded-xl bg-accent py-3.5 text-[15px] font-medium text-ink">
          Entrar
        </button>
        <p className="pt-1 text-center text-[12px] text-muted">Os dados ficam só neste aparelho.</p>
      </form>
      {error && (
        <p role="alert" className="mt-4 text-[14px] leading-relaxed text-[#C38E55]">
          {error}
        </p>
      )}
    </Brand>
  );
}

function CodeSignIn() {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const normalized = email.trim().toLowerCase();

  async function requestCode(e?: React.FormEvent) {
    e?.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(normalized)) return setError("Informe um e-mail válido.");
    setBusy(true);
    setError(null);
    setInfo(null);
    try {
      await sendCode(normalized);
      setStep("code");
      setCode("");
      if (step === "code") setInfo("Enviamos um novo código.");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function confirm(e: React.FormEvent) {
    e.preventDefault();
    const token = code.replace(/\D/g, "");
    if (token.length !== 6) return setError("O código tem 6 dígitos.");
    setBusy(true);
    setError(null);
    try {
      await verifyCode(normalized, token);
      // O AuthGate leva para o início assim que a sessão é confirmada.
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <div className="pt-safe flex min-h-dvh flex-col pb-10">
      <div className="mt-16 flex flex-1 flex-col">
        <Symbol className="h-12 w-auto self-start text-paper" />
        <Logotype className="mt-6 h-[14px] w-auto self-start text-paper" />
        <InstalledHint />
        <h1 className="mt-10 text-[34px] font-semibold leading-[1.08] tracking-[-0.02em]">
          O que você aprendeu, aula a aula.
        </h1>
        <p className="mt-4 text-[15px] leading-relaxed text-stone">
          Acesso exclusivo para alunos e professores da SEJJA. Use o e-mail cadastrado na academia.
        </p>

        {step === "email" ? (
          <form onSubmit={requestCode} className="mt-10 space-y-3" noValidate>
            <label className="block">
              <span className="sr-only">E-mail</span>
              <input
                type="email"
                inputMode="email"
                autoComplete="email"
                autoCapitalize="none"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError(null);
                }}
                placeholder="seu@email.com"
                className={input}
              />
            </label>
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-xl bg-accent py-3.5 text-[15px] font-medium text-ink disabled:opacity-60"
            >
              {busy ? "Enviando..." : "Receber código de acesso"}
            </button>
            <p className="pt-1 text-center text-[12px] text-muted">Sem senha. Enviamos um código de 6 dígitos para o seu e-mail.</p>
          </form>
        ) : (
          <form onSubmit={confirm} className="mt-10 space-y-3" noValidate>
            <p className="text-[15px] leading-relaxed">
              Enviamos um código para <span className="font-medium">{normalized}</span>. Digite abaixo.
            </p>
            <label className="block">
              <span className="sr-only">Código de 6 dígitos</span>
              <input
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={code}
                onChange={(e) => {
                  setCode(e.target.value.replace(/\D/g, "").slice(0, 6));
                  setError(null);
                }}
                placeholder="000000"
                className={`${input} text-center text-[24px] tracking-[0.5em] tabular-nums`}
                autoFocus
              />
            </label>
            <button
              type="submit"
              disabled={busy || code.length !== 6}
              className="w-full rounded-xl bg-accent py-3.5 text-[15px] font-medium text-ink disabled:opacity-60"
            >
              {busy ? "Entrando..." : "Entrar"}
            </button>
            <div className="flex justify-between pt-1 text-[13px] text-muted">
              <button
                type="button"
                onClick={() => {
                  setStep("email");
                  setError(null);
                  setInfo(null);
                }}
                className="underline underline-offset-4"
              >
                Usar outro e-mail
              </button>
              <button type="button" onClick={() => requestCode()} disabled={busy} className="underline underline-offset-4">
                Enviar novo código
              </button>
            </div>
            <p className="text-[12px] leading-relaxed text-muted">Não chegou? Confira a caixa de spam. O código vale por 1 hora.</p>
          </form>
        )}

        {error && (
          <p role="alert" className="mt-4 text-[14px] leading-relaxed text-[#C38E55]">
            {error}
          </p>
        )}
        {info && !error && <p className="mt-4 text-[14px] text-stone">{info}</p>}
      </div>

      <p className="mt-10 text-center text-[11px] leading-relaxed text-muted">{academy.address}</p>
    </div>
  );
}
