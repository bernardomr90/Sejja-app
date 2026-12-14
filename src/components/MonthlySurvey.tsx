"use client";

import { useEffect, useState } from "react";
import { useSession } from "./AuthProvider";
import { FormError } from "./States";
import { isStaff } from "@/data/types";
import { sendSurvey, useMonthlySurvey } from "@/lib/data";

const DISMISS_KEY = "sejja.survey.dismissed";

/** Pesquisa da academia: aparece no Início uma vez por mês, só para alunos, e pode ser dispensada. */
export function MonthlySurvey() {
  const user = useSession();
  const survey = useMonthlySurvey();
  const [dismissed, setDismissed] = useState<string | null>("?");
  const [score, setScore] = useState<number | null>(null);
  const [improve, setImprove] = useState("");
  const [rotating, setRotating] = useState("");
  const [canContact, setCanContact] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => setDismissed(window.localStorage.getItem(DISMISS_KEY)), []);

  const s = survey.data;
  if (isStaff(user) || !s || dismissed === "?") return null;
  if (done) {
    return (
      <div className="mt-6 rounded-2xl border border-line px-5 py-4 text-[14px] text-stone" role="status">
        Obrigado. Sua resposta foi registrada.
      </div>
    );
  }
  if (s.answered || dismissed === s.month) return null;

  async function submit() {
    if (score === null || !s) return;
    setBusy(true);
    setError(null);
    try {
      await sendSurvey({ surveyId: s.id, score, improve, rotatingAnswer: rotating, canContact });
      setDone(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mt-6 rounded-2xl border border-line p-5" aria-label="Pesquisa do mês">
      <div className="flex items-start justify-between gap-3">
        <p className="eyebrow">Pesquisa do mês</p>
        <button
          type="button"
          onClick={() => {
            window.localStorage.setItem(DISMISS_KEY, s.month);
            setDismissed(s.month);
          }}
          className="text-[12px] text-muted underline underline-offset-4"
        >
          Agora não
        </button>
      </div>
      <p className="mt-3 text-[16px] font-medium leading-snug">De 0 a 10, quanto você recomendaria a SEJJA a um amigo?</p>
      <div className="mt-4 grid grid-cols-11 gap-1" role="radiogroup" aria-label="Nota de 0 a 10">
        {Array.from({ length: 11 }, (_, n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={score === n}
            onClick={() => setScore(n)}
            className={`rounded-md border py-2 text-[13px] tabular-nums transition-colors ${
              score === n ? "border-paper bg-paper font-medium text-ink" : "border-line text-stone"
            }`}
          >
            {n}
          </button>
        ))}
      </div>
      <div className="mt-1.5 flex justify-between text-[11px] text-muted">
        <span>Nada provável</span>
        <span>Muito provável</span>
      </div>

      {score !== null && (
        <div className="mt-5 space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-[13px] text-stone">O que faria a SEJJA ainda melhor?</span>
            <textarea
              rows={3}
              value={improve}
              onChange={(e) => setImprove(e.target.value)}
              className="w-full resize-y rounded-xl border border-line bg-surface p-3.5 text-[15px] leading-relaxed text-paper focus:border-graphite focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[13px] text-stone">{s.rotatingQuestion}</span>
            <textarea
              rows={2}
              value={rotating}
              onChange={(e) => setRotating(e.target.value)}
              className="w-full resize-y rounded-xl border border-line bg-surface p-3.5 text-[15px] leading-relaxed text-paper focus:border-graphite focus:outline-none"
            />
          </label>
          <label className="flex items-start gap-3 text-[14px] leading-relaxed text-stone">
            <input
              type="checkbox"
              checked={canContact}
              onChange={(e) => setCanContact(e.target.checked)}
              className="mt-1 h-4 w-4 accent-[#8A9A90]"
            />
            Pode me procurar sobre isso
          </label>
          <p className="text-[12px] leading-relaxed text-muted">
            As respostas são anônimas. Seu nome só aparece para a equipe se você marcar a opção acima.
          </p>
          {error && <FormError>{error}</FormError>}
          <button
            type="button"
            onClick={submit}
            disabled={busy}
            className="w-full rounded-xl bg-paper py-3 text-[15px] font-medium text-ink disabled:opacity-60"
          >
            {busy ? "Enviando..." : "Enviar"}
          </button>
        </div>
      )}
    </section>
  );
}
