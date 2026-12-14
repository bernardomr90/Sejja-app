"use client";

import { useState } from "react";
import { useSession } from "./AuthProvider";
import { Empty, ErrorBox, FormError, Loading } from "./States";
import type { Role } from "@/data/types";
import { formatShortDate } from "@/lib/dates";
import { removeAccess, setAccessRole, upsertAccess, useAccessList } from "@/lib/data";

const ROLES: { value: Role; label: string }[] = [
  { value: "aluno", label: "Aluno" },
  { value: "professor", label: "Professor" },
  { value: "admin", label: "Administração" },
];

const EMAIL = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;

/** Lê uma lista colada: um por linha, com ou sem nome ("Nome <email>", "email, Nome", "Nome; email"). */
export function parseAccessList(text: string): { email: string; name: string | null }[] {
  const seen = new Set<string>();
  const out: { email: string; name: string | null }[] = [];
  for (const line of text.split(/\r?\n/)) {
    const match = line.match(EMAIL);
    if (!match) continue;
    const email = match[0].toLowerCase();
    if (seen.has(email)) continue;
    seen.add(email);
    const name = line
      .replace(match[0], "")
      .replace(/[<>,;\t"]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    out.push({ email, name: name || null });
  }
  return out;
}

/** Admin: quem pode entrar no app. */
export function AccessPanel() {
  const user = useSession();
  const access = useAccessList();
  const [text, setText] = useState("");
  const [role, setRole] = useState<Role>("aluno");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [filter, setFilter] = useState("");

  const parsed = parseAccessList(text);

  async function add() {
    if (parsed.length === 0) return setError("Nenhum e-mail encontrado no texto.");
    setBusy(true);
    setError(null);
    setInfo(null);
    try {
      const existing = new Map((access.data ?? []).map((a) => [a.email, a]));
      // Não rebaixa quem já é professor/admin ao colar uma lista de alunos, e mantém o nome já cadastrado.
      await upsertAccess(
        parsed.map((p) => {
          const prev = existing.get(p.email);
          return { email: p.email, name: p.name ?? prev?.name ?? null, role: prev && prev.role !== "aluno" ? prev.role : role };
        }),
      );
      setInfo(`${parsed.length} ${parsed.length === 1 ? "e-mail incluído" : "e-mails incluídos"}.`);
      setText("");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function run(fn: () => Promise<void>) {
    setError(null);
    setInfo(null);
    try {
      await fn();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  const list = access.data ?? [];
  const f = filter.trim().toLowerCase();
  const shown = list.filter((a) => !f || a.email.includes(f) || (a.name ?? "").toLowerCase().includes(f));
  const joined = list.filter((a) => a.joinedAt).length;

  return (
    <>
      <div className="rounded-2xl border border-line p-5">
        <p className="eyebrow mb-3">Autorizar acesso</p>
        <textarea
          rows={4}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={"Um por linha. Pode incluir o nome:\nAna Souza, ana@email.com"}
          aria-label="E-mails para autorizar"
          className="w-full resize-y rounded-xl border border-line bg-surface p-3.5 text-[15px] leading-relaxed text-paper placeholder:text-muted focus:border-graphite focus:outline-none"
        />
        <div className="mt-3 flex gap-2">
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as Role)}
            aria-label="Perfil"
            className="min-w-0 flex-1 rounded-xl border border-line bg-surface px-3 py-3 text-[14px] text-paper focus:outline-none"
          >
            {ROLES.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={add}
            disabled={busy || parsed.length === 0}
            className="shrink-0 rounded-xl bg-paper px-5 text-[14px] font-medium text-ink disabled:opacity-40"
          >
            {busy ? "Salvando..." : parsed.length > 1 ? `Incluir ${parsed.length}` : "Incluir"}
          </button>
        </div>
        <p className="mt-3 text-[12px] leading-relaxed text-muted">
          Use o e-mail cadastrado no Next Fit. Quem está na lista entra no app com o código enviado por e-mail.
        </p>
        {error && (
          <div className="mt-3">
            <FormError>{error}</FormError>
          </div>
        )}
        {info && <p className="mt-3 text-[14px] text-stone">{info}</p>}
      </div>

      <div className="mb-3 mt-10 flex items-baseline justify-between">
        <h2 className="eyebrow">Lista de acesso</h2>
        {list.length > 0 && (
          <span className="text-xs text-muted">
            {joined} de {list.length} já entraram
          </span>
        )}
      </div>
      {access.isPending ? (
        <Loading />
      ) : access.error ? (
        <ErrorBox error={access.error} retry={() => access.refetch()} />
      ) : list.length === 0 ? (
        <Empty>Ninguém na lista ainda.</Empty>
      ) : (
        <>
          {list.length > 8 && (
            <input
              type="search"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Buscar por nome ou e-mail"
              aria-label="Buscar na lista"
              className="mb-3 w-full rounded-xl border border-line bg-surface px-4 py-3 text-[15px] text-paper placeholder:text-muted focus:border-graphite focus:outline-none"
            />
          )}
          <ul className="divide-y divide-line rounded-2xl border border-line">
            {shown.map((a) => {
              const self = a.email === user?.email;
              return (
                <li key={a.email} className="px-5 py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-[15px] font-medium">{a.name ?? a.email}</p>
                      {a.name && <p className="truncate text-[13px] text-muted">{a.email}</p>}
                      <p className="mt-1 text-[12px] text-muted">
                        {a.joinedAt ? (
                          <span className="text-accent">Entrou em {formatShortDate(a.joinedAt.slice(0, 10))}</span>
                        ) : (
                          "Ainda não entrou"
                        )}
                        {a.lastSeenAt && ` · último acesso ${formatShortDate(a.lastSeenAt.slice(0, 10))}`}
                      </p>
                    </div>
                    <select
                      value={a.role}
                      disabled={self}
                      onChange={(e) => run(() => setAccessRole(a.email, e.target.value as Role))}
                      aria-label={`Perfil de ${a.name ?? a.email}`}
                      className="shrink-0 rounded-lg border border-line bg-surface px-2 py-1.5 text-[12px] text-stone focus:outline-none disabled:opacity-50"
                    >
                      {ROLES.map((r) => (
                        <option key={r.value} value={r.value}>
                          {r.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  {!self && (
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm(`Remover o acesso de ${a.name ?? a.email}? A pessoa deixa de entrar no app na hora.`))
                          run(() => removeAccess(a.email));
                      }}
                      className="mt-2 text-[12px] text-muted underline underline-offset-4"
                    >
                      Remover acesso
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}
    </>
  );
}
