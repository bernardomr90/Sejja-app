"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { AccessPanel } from "./AccessPanel";
import { ImportContent } from "./ContentTransfer";
import { useSession } from "./AuthProvider";
import { FundamentalsAdmin } from "./FundamentalsAdmin";
import { LessonForm } from "./LessonForm";
import { QuestionsPanel } from "./QuestionsPanel";
import { Empty, ErrorBox, Loading } from "./States";
import { SurveyPanel } from "./SurveyPanel";
import { WhatsAppButton } from "./WhatsAppButton";
import { isStaff, type Lesson } from "@/data/types";
import { formatShortDate } from "@/lib/dates";
import { deleteLesson, isDemo, useLessons, useQuestions } from "@/lib/data";
import { lessonHref } from "@/lib/positions";

type Tab = "aulas" | "duvidas" | "pesquisa" | "acessos";
type Mode = { kind: "list" } | { kind: "new" } | { kind: "fundamentals" } | { kind: "edit" | "duplicate"; lesson: Lesson } | { kind: "done"; id: string };

export function ProfessorPanel() {
  const user = useSession();
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const questions = useQuestions();

  if (!isStaff(user)) return <Empty>Área exclusiva dos professores da SEJJA.</Empty>;

  const admin = user?.role === "admin";
  const requested = params.get("aba") as Tab | null;
  const tab: Tab = requested && (requested !== "acessos" || admin) ? requested : "aulas";
  const pending = (questions.data ?? []).filter((q) => !q.answer).length;

  const tabs: { id: Tab; label: string }[] = [
    { id: "aulas", label: "Aulas" },
    { id: "duvidas", label: pending ? `Dúvidas (${pending})` : "Dúvidas" },
    { id: "pesquisa", label: "Pesquisa" },
    ...(admin ? [{ id: "acessos" as Tab, label: "Acessos" }] : []),
  ];

  return (
    <>
      <nav className="-mx-5 mb-6 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]" aria-label="Seções do professor">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-current={tab === t.id ? "page" : undefined}
            onClick={() => router.replace(t.id === "aulas" ? pathname : `${pathname}?aba=${t.id}`, { scroll: false })}
            className={`shrink-0 rounded-full border px-3.5 py-1.5 text-[13px] transition-colors ${
              tab === t.id ? "border-paper bg-paper text-ink" : "border-line text-stone hover:border-graphite"
            }`}
          >
            {t.label}
          </button>
        ))}
      </nav>

      {tab === "aulas" && <LessonsAdmin />}
      {tab === "aulas" && admin && !isDemo && <ImportContent />}
      {tab === "duvidas" && <QuestionsPanel />}
      {tab === "pesquisa" && <SurveyPanel admin={admin} />}
      {tab === "acessos" && admin && <AccessPanel />}
    </>
  );
}

function LessonsAdmin() {
  const lessons = useLessons();
  const [mode, setMode] = useState<Mode>({ kind: "list" });
  const [error, setError] = useState<string | null>(null);

  const top = () => window.scrollTo({ top: 0 });

  if (mode.kind === "new" || mode.kind === "edit" || mode.kind === "duplicate") {
    const lesson = mode.kind === "new" ? undefined : mode.lesson;
    return (
      <LessonForm
        key={`${mode.kind}-${lesson?.id ?? "new"}`}
        initial={lesson}
        duplicate={mode.kind === "duplicate"}
        onCancel={() => setMode({ kind: "list" })}
        onDone={(id) => {
          setMode({ kind: "done", id });
          top();
        }}
      />
    );
  }

  if (mode.kind === "fundamentals") return <FundamentalsAdmin onBack={() => setMode({ kind: "list" })} />;

  if (mode.kind === "done") {
    const lesson = lessons.data?.find((l) => l.id === mode.id);
    return (
      <div className="rounded-2xl border border-line p-6">
        <p className="eyebrow text-accent">Aula publicada</p>
        <h2 className="mt-3 text-[24px] font-semibold leading-[1.15] tracking-[-0.02em]">{lesson?.theme ?? "Aula salva."}</h2>
        <p className="mt-2 text-[14px] leading-relaxed text-stone">
          Já está no diário de todos os alunos. Avise a turma no grupo do WhatsApp.
        </p>
        <div className="mt-6 space-y-3">
          {lesson && <WhatsAppButton lesson={lesson} session={lesson.sessions[0]} tone="solid" />}
          <Link
            href={lessonHref(mode.id)}
            className="flex w-full items-center justify-center rounded-xl border border-line py-3.5 text-[15px] text-stone"
          >
            Ver aula
          </Link>
          <button type="button" onClick={() => setMode({ kind: "list" })} className="w-full py-2 text-[13px] text-muted underline underline-offset-4">
            Voltar
          </button>
        </div>
      </div>
    );
  }

  const list = [...(lessons.data ?? [])].sort(
    (a, b) => (b.sessions[0]?.date ?? "").localeCompare(a.sessions[0]?.date ?? "") || b.theme.localeCompare(a.theme),
  );

  return (
    <>
      <button
        type="button"
        onClick={() => setMode({ kind: "new" })}
        className="flex w-full items-center justify-between rounded-2xl bg-paper px-5 py-5 text-left text-ink"
      >
        <span>
          <span className="block text-[17px] font-semibold">Registrar aula</span>
          <span className="mt-0.5 block text-[13px] text-graphite/70">Tema, turmas, posições e link do vídeo</span>
        </span>
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-xl text-paper" aria-hidden>
          +
        </span>
      </button>

      <button
        type="button"
        onClick={() => {
          setMode({ kind: "fundamentals" });
          top();
        }}
        className="mt-3 flex w-full items-center justify-between rounded-2xl border border-line px-5 py-4 text-left"
      >
        <span>
          <span className="block text-[15px] font-semibold">Gravar fundamento</span>
          <span className="mt-0.5 block text-[13px] text-muted">Posições básicas para o aluno novo: passo a passo e vídeo</span>
        </span>
        <span className="text-[18px] text-muted" aria-hidden>
          ›
        </span>
      </button>

      <div className="mb-3 mt-10 flex items-baseline justify-between">
        <h2 className="eyebrow">Aulas registradas</h2>
        {list.length > 0 && <span className="text-xs text-muted">{list.length}</span>}
      </div>
      {error && <ErrorBox error={new Error(error)} />}
      {lessons.isPending ? (
        <Loading />
      ) : lessons.error ? (
        <ErrorBox error={lessons.error} retry={() => lessons.refetch()} />
      ) : list.length === 0 ? (
        <Empty>Nenhuma aula registrada ainda.</Empty>
      ) : (
        <ul className="divide-y divide-line rounded-2xl border border-line">
          {list.map((l) => (
            <li key={l.id} className="px-5 py-4">
              <Link href={lessonHref(l.id)} className="block min-w-0">
                <p className="truncate text-[15px] font-medium">{l.theme}</p>
                <p className="mt-0.5 text-[12px] text-muted">
                  {l.sessions.map((s) => `${formatShortDate(s.date)} ${s.className.replace("SEJJA ", "")}`).join(" · ")}
                  {" · "}
                  {l.videos.length} {l.videos.length === 1 ? "vídeo" : "vídeos"}
                </p>
              </Link>
              <div className="mt-2.5 flex gap-4 text-[13px]">
                <button type="button" onClick={() => setMode({ kind: "edit", lesson: l })} className="text-stone underline underline-offset-4">
                  Editar
                </button>
                <button type="button" onClick={() => setMode({ kind: "duplicate", lesson: l })} className="text-stone underline underline-offset-4">
                  Duplicar
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (!confirm(`Excluir a aula "${l.theme}"? As anotações e dúvidas dos alunos sobre ela também serão apagadas.`)) return;
                    try {
                      setError(null);
                      await deleteLesson(l.id);
                    } catch (err) {
                      setError((err as Error).message);
                    }
                  }}
                  className="text-muted underline underline-offset-4"
                >
                  Excluir
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
