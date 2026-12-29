"use client";

// Camada de dados: Supabase + React Query.
// Sem as variáveis do Supabase, o app roda em modo demonstração (src/lib/demo.ts):
// tudo fica no próprio aparelho, com conteúdo de exemplo. As telas não mudam.

import { QueryClient, useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import type {
  AccessEntry,
  Bonus,
  ClarityLevel,
  CoachClarity,
  FeedbackComment,
  Lesson,
  LessonClarity,
  LessonEntry,
  LessonFeedback,
  MonthlySurvey,
  Position,
  PositionCategory,
  ProgramLesson,
  Fundamental,
  PositionClarity,
  Question,
  QuestionTarget,
  Role,
  Session,
  StudentNote,
  SurveyComment,
  SurveySummary,
} from "@/data/types";
import * as demo from "./demo";
import { lessonKey, lessonReleaseOf } from "./program";
import { isConfigured, supabase } from "./supabase";
import { youTubeId } from "./youtube";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 60_000, retry: 1, refetchOnWindowFocus: true },
  },
});

const sb = () => supabase();

/** true = sem Supabase: protótipo para demonstração, dados só no aparelho. */
export const isDemo = !isConfigured;

/** Roda a operação da demonstração com uma pequena espera, como se fosse a rede. */
async function local<T>(fn: () => T): Promise<T> {
  await new Promise((r) => setTimeout(r, 120));
  return fn();
}

/** Converte erros do banco em mensagens para o usuário. */
function fail(error: { message?: string; code?: string } | null, fallback = "Não foi possível salvar. Tente de novo."): never {
  const msg = error?.message ?? "";
  if (/not_allowed|row-level security|permission denied/i.test(msg) || error?.code === "42501")
    throw new Error("Você não tem permissão para esta ação.");
  if (/lesson_needs_session/.test(msg)) throw new Error("Informe ao menos um dia e turma.");
  if (/Failed to fetch|NetworkError|network/i.test(msg)) throw new Error("Sem conexão. Verifique a internet e tente de novo.");
  throw new Error(fallback);
}

async function currentUserId(): Promise<string> {
  const { data } = await sb().auth.getSession();
  const id = data.session?.user.id;
  if (!id) throw new Error("Sessão expirada. Entre de novo.");
  return id;
}

// ---------------------------------------------------------------------------
// Sessão e login
// ---------------------------------------------------------------------------

export type AuthState =
  | { status: "loading" }
  | { status: "signedOut" }
  | { status: "noAccess"; email: string }
  | { status: "error" }
  | { status: "signedIn"; session: Session };

/** Envia o código de 6 dígitos por e-mail. */
export async function sendCode(email: string) {
  const { error } = await sb().auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
  if (!error) return;
  if (error.status === 429 || /rate limit|security purposes/i.test(error.message))
    throw new Error("Muitas tentativas. Aguarde um minuto e tente de novo.");
  // O gatilho do banco recusa e-mails fora da lista; o serviço de login devolve erro de banco.
  if (/database error|email_not_allowed|signups not allowed/i.test(error.message))
    throw new Error("Este e-mail não está cadastrado na SEJJA. Fale com a recepção.");
  if (/fetch|network/i.test(error.message)) throw new Error("Sem conexão. Verifique a internet e tente de novo.");
  // Outra falha do servidor: em geral, o envio do e-mail (SMTP) não funcionou.
  if ((error.status ?? 0) >= 500 || /sending|smtp/i.test(error.message))
    throw new Error(
      "Não foi possível enviar o e-mail com o código. Tente de novo em alguns minutos; se continuar, avise a administração.",
    );
  throw new Error("Não foi possível enviar o código. Tente de novo.");
}

/** Confere o código digitado. */
export async function verifyCode(email: string, code: string) {
  const { error } = await sb().auth.verifyOtp({ email, token: code, type: "email" });
  if (!error) {
    await queryClient.invalidateQueries({ queryKey: ["me"] });
    return;
  }
  if (error.status === 429) throw new Error("Muitas tentativas. Aguarde um minuto e tente de novo.");
  throw new Error("Código inválido ou expirado. Confira o e-mail ou peça um novo código.");
}

export async function signOut() {
  if (isDemo) demo.demoSignOut();
  else await sb().auth.signOut();
  queryClient.clear();
}

/** Dados do usuário conectado (nome, e-mail, papel). null = sem acesso (fora da lista). */
export async function fetchMe(): Promise<Session | null> {
  const { data, error } = await sb().rpc("me");
  if (error) fail(error, "Não foi possível carregar sua conta.");
  const row = (data as { id: string; email: string; name: string; role: Role }[])[0];
  return row ? { id: row.id, email: row.email, name: row.name, role: row.role } : null;
}

// O estado de login (useAuth, useSession) vive em src/components/AuthProvider.tsx.

// ---------------------------------------------------------------------------
// Aulas
// ---------------------------------------------------------------------------

type PositionRow = { id: string; name: string; category: PositionCategory; steps: string[]; common_mistakes: string[] };

const toPosition = (p: PositionRow): Position => ({
  id: p.id,
  name: p.name,
  category: p.category,
  steps: p.steps ?? [],
  commonMistakes: p.common_mistakes ?? [],
});

type LessonRow = {
  id: string;
  theme: string;
  summary: string;
  coach: string;
  created_by: string | null;
  lesson_sessions: { id: string; date: string; time: string; class_name: string }[];
  lesson_positions: { ord: number; positions: PositionRow | null }[];
  lesson_videos: { id: string; title: string; url: string; position_id: string | null; ord: number }[];
};

const LESSON_SELECT = `id, theme, summary, coach, created_by,
  lesson_sessions (id, date, time, class_name),
  lesson_positions (ord, positions (id, name, category, steps, common_mistakes)),
  lesson_videos (id, title, url, position_id, ord)`;

function toLesson(r: LessonRow): Lesson {
  return {
    id: r.id,
    theme: r.theme,
    summary: r.summary,
    coach: r.coach,
    createdBy: r.created_by,
    sessions: r.lesson_sessions
      .map((s) => ({ id: s.id, date: s.date, time: s.time, className: s.class_name }))
      .sort((a, b) => b.date.localeCompare(a.date) || b.time.localeCompare(a.time)),
    positions: r.lesson_positions
      .filter((lp) => lp.positions)
      .sort((a, b) => a.ord - b.ord)
      .map((lp) => toPosition(lp.positions!)),
    videos: r.lesson_videos
      .sort((a, b) => a.ord - b.ord)
      .map((v) => ({ id: v.id, title: v.title, src: v.url, positionId: v.position_id ?? undefined })),
  };
}

export async function fetchLessons(): Promise<Lesson[]> {
  if (isDemo) return local(demo.demoLessons);
  const { data, error } = await sb().from("lessons").select(LESSON_SELECT);
  if (error) fail(error, "Não foi possível carregar as aulas.");
  return (data as unknown as LessonRow[]).map(toLesson);
}

export function useLessons() {
  return useQuery({ queryKey: ["lessons"], queryFn: fetchLessons });
}

/** Diário: uma entrada por dia/turma em que a aula foi dada, da mais recente para a mais antiga. */
export function useLessonEntries() {
  const q = useLessons();
  const entries = useMemo<LessonEntry[]>(
    () =>
      (q.data ?? [])
        .flatMap((lesson) => lesson.sessions.map((session) => ({ key: `${lesson.id}:${session.id}`, lesson, session })))
        .sort((a, b) => b.session.date.localeCompare(a.session.date) || b.session.time.localeCompare(a.session.time)),
    [q.data],
  );
  return { ...q, entries };
}

export function useLesson(id: string | null) {
  const q = useLessons();
  return { ...q, lesson: id ? q.data?.find((l) => l.id === id) : undefined };
}

/** Rascunho enviado pelo formulário do professor. */
export interface LessonDraft {
  id?: string;
  theme: string;
  summary: string;
  coach: string;
  sessions: { date: string; time: string; className: string }[];
  /** Posição da biblioteca ({ id }) ou nova (sem id). */
  positions: ({ id: string } | { name: string; category: PositionCategory; steps: string[]; commonMistakes: string[] })[];
  videos: { title: string; url: string; positionIndex?: number }[];
}

export async function saveLesson(draft: LessonDraft): Promise<string> {
  if (isDemo) {
    const newId = await local(() => demo.demoSaveLesson(draft));
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["lessons"] }),
      queryClient.invalidateQueries({ queryKey: ["positions"] }),
    ]);
    return newId;
  }
  const p = {
    id: draft.id,
    theme: draft.theme,
    summary: draft.summary,
    coach: draft.coach,
    sessions: draft.sessions.map((s) => ({ date: s.date, time: s.time, class_name: s.className })),
    positions: draft.positions.map((pos) =>
      "id" in pos
        ? { id: pos.id }
        : { name: pos.name, category: pos.category, steps: pos.steps, common_mistakes: pos.commonMistakes },
    ),
    videos: draft.videos.map((v) => ({
      title: v.title,
      // Guarda sempre no formato curto e válido para o banco.
      url: `https://youtu.be/${youTubeId(v.url)}`,
      position_index: v.positionIndex ?? null,
    })),
  };
  const { data, error } = await sb().rpc("save_lesson", { p });
  if (error) fail(error, "Não foi possível publicar a aula. Tente de novo.");
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: ["lessons"] }),
    queryClient.invalidateQueries({ queryKey: ["positions"] }),
  ]);
  return data as string;
}

export async function deleteLesson(id: string) {
  if (isDemo) {
    await local(() => demo.demoDeleteLesson(id));
    await queryClient.invalidateQueries();
    return;
  }
  const { error } = await sb().from("lessons").delete().eq("id", id);
  if (error) fail(error, "Não foi possível excluir a aula.");
  await queryClient.invalidateQueries({ queryKey: ["lessons"] });
}

// ---------------------------------------------------------------------------
// Programa de 16 semanas: conteúdo gravado com antecedência
// ---------------------------------------------------------------------------

type ProgramLessonRow = {
  id: string;
  cycle: number;
  week: number;
  aula: number;
  title: string;
  summary: string;
  release_at: string;
  program_lesson_positions: { ord: number; positions: PositionRow | null }[];
  program_lesson_videos: { id: string; title: string; url: string; position_id: string | null; ord: number }[];
};

/**
 * Aulas gravadas do programa, por "ciclo-semana-aula" (lessonKey). O aluno recebe só as
 * aulas já abertas (o banco filtra pelo RLS; na demonstração, o filtro é feito no aparelho).
 */
export async function fetchProgramLessons(): Promise<Record<string, ProgramLesson>> {
  if (isDemo) return local(demo.demoProgramLessons);
  const { data, error } = await sb()
    .from("program_lessons")
    .select(`id, cycle, week, aula, title, summary, release_at,
      program_lesson_positions (ord, positions (id, name, category, steps, common_mistakes)),
      program_lesson_videos (id, title, url, position_id, ord)`);
  if (error) fail(error, "Não foi possível carregar o programa.");
  return Object.fromEntries(
    (data as unknown as ProgramLessonRow[]).map((r) => [
      lessonKey(r.cycle, r.week, r.aula),
      {
        id: r.id,
        cycle: r.cycle,
        week: r.week,
        aula: r.aula,
        title: r.title,
        summary: r.summary,
        releaseAt: r.release_at,
        positions: r.program_lesson_positions
          .filter((x) => x.positions)
          .sort((a, b) => a.ord - b.ord)
          .map((x) => toPosition(x.positions!)),
        videos: r.program_lesson_videos
          .sort((a, b) => a.ord - b.ord)
          .map((v) => ({ id: v.id, title: v.title, src: v.url, positionId: v.position_id ?? undefined })),
      },
    ]),
  );
}

export function useProgramLessons() {
  return useQuery({ queryKey: ["program"], queryFn: fetchProgramLessons });
}

/** Aula gravada já aberta para os alunos? */
export const isProgramLessonOpen = (l: Pick<ProgramLesson, "releaseAt">, now = Date.now()) => now >= Date.parse(l.releaseAt);

export interface ProgramLessonDraft {
  cycle: number;
  week: number;
  aula: number;
  title: string;
  summary: string;
  positions: LessonDraft["positions"];
  videos: LessonDraft["videos"];
}

export async function saveProgramLesson(draft: ProgramLessonDraft) {
  const releaseAt = lessonReleaseOf(draft.cycle, draft.week, draft.aula).iso;
  if (isDemo) {
    await local(() => demo.demoSaveProgramLesson(draft, releaseAt));
  } else {
    const p = {
      cycle: draft.cycle,
      week: draft.week,
      aula: draft.aula,
      title: draft.title,
      summary: draft.summary,
      release_at: releaseAt,
      positions: draft.positions.map((pos) =>
        "id" in pos
          ? { id: pos.id }
          : { name: pos.name, category: pos.category, steps: pos.steps, common_mistakes: pos.commonMistakes },
      ),
      videos: draft.videos.map((v) => ({
        title: v.title,
        url: `https://youtu.be/${youTubeId(v.url)}`,
        position_index: v.positionIndex ?? null,
      })),
    };
    const { error } = await sb().rpc("save_program_lesson", { p });
    if (error) fail(error, "Não foi possível salvar a aula. Tente de novo.");
  }
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: ["program"] }),
    queryClient.invalidateQueries({ queryKey: ["positions"] }),
  ]);
}

// ---------------------------------------------------------------------------
// Fundamentos: posições básicas fixas da biblioteca
// ---------------------------------------------------------------------------

type FundamentalRow = { ord: number; video_url: string | null; positions: PositionRow | null };

export async function fetchFundamentals(): Promise<Fundamental[]> {
  if (isDemo) return local(demo.demoFundamentals);
  const { data, error } = await sb()
    .from("fundamentals")
    .select("ord, video_url, positions (id, name, category, steps, common_mistakes)")
    .order("ord");
  if (error) fail(error, "Não foi possível carregar os fundamentos.");
  return (data as unknown as FundamentalRow[])
    .filter((r) => r.positions)
    .map((r) => ({ position: toPosition(r.positions!), ord: r.ord, videoUrl: r.video_url }));
}

export function useFundamentals() {
  return useQuery({ queryKey: ["fundamentals"], queryFn: fetchFundamentals });
}

export interface FundamentalDraft {
  /** Vazio = novo fundamento. */
  positionId?: string;
  name: string;
  category: PositionCategory;
  steps: string[];
  commonMistakes: string[];
  /** Link do YouTube; vazio = sem vídeo. */
  videoUrl: string;
}

export async function saveFundamental(draft: FundamentalDraft) {
  const id = youTubeId(draft.videoUrl);
  const videoUrl = id ? `https://youtu.be/${id}` : null;
  if (isDemo) {
    await local(() => demo.demoSaveFundamental(draft, videoUrl));
  } else {
    const p = {
      position_id: draft.positionId ?? null,
      name: draft.name,
      category: draft.category,
      steps: draft.steps,
      common_mistakes: draft.commonMistakes,
      video_url: videoUrl,
    };
    const { error } = await sb().rpc("save_fundamental", { p });
    if (error) fail(error, "Não foi possível salvar o fundamento. Tente de novo.");
  }
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: ["fundamentals"] }),
    queryClient.invalidateQueries({ queryKey: ["positions"] }),
  ]);
}

// ---------------------------------------------------------------------------
// Posição bônus
// ---------------------------------------------------------------------------

type BonusRow = {
  id: string;
  title: string;
  summary: string;
  release_at: string;
  bonus_positions: { ord: number; positions: PositionRow | null }[];
  bonus_videos: { id: string; title: string; url: string; position_id: string | null; ord: number }[];
};

/** Bônus visíveis, do mais novo ao mais antigo. O aluno recebe só os já liberados (RLS). */
export async function fetchBonuses(): Promise<Bonus[]> {
  if (isDemo) return local(demo.demoBonuses);
  const { data, error } = await sb()
    .from("bonuses")
    .select(`id, title, summary, release_at,
      bonus_positions (ord, positions (id, name, category, steps, common_mistakes)),
      bonus_videos (id, title, url, position_id, ord)`)
    .order("release_at", { ascending: false });
  if (error) fail(error, "Não foi possível carregar os bônus.");
  return (data as unknown as BonusRow[]).map((r) => ({
    id: r.id,
    title: r.title,
    summary: r.summary,
    releaseAt: r.release_at,
    positions: r.bonus_positions
      .filter((x) => x.positions)
      .sort((a, b) => a.ord - b.ord)
      .map((x) => toPosition(x.positions!)),
    videos: r.bonus_videos
      .sort((a, b) => a.ord - b.ord)
      .map((v) => ({ id: v.id, title: v.title, src: v.url, positionId: v.position_id ?? undefined })),
  }));
}

export function useBonuses() {
  return useQuery({ queryKey: ["bonuses"], queryFn: fetchBonuses });
}

/** Já liberado? */
export const isBonusOpen = (b: Pick<Bonus, "releaseAt">, now = Date.now()) => now >= Date.parse(b.releaseAt);

/** Liberado nos últimos 7 dias: aparece como "Novo". */
export const isBonusNew = (b: Pick<Bonus, "releaseAt">, now = Date.now()) =>
  isBonusOpen(b, now) && now - Date.parse(b.releaseAt) < 7 * 24 * 60 * 60 * 1000;

/** Data e hora do Rio no formato gravado (o Rio não tem horário de verão). */
export const rioDateTime = (date: string, time: string) => `${date}T${time}:00-03:00`;

export interface BonusDraft {
  id?: string;
  title: string;
  summary: string;
  /** Vazio = liberar agora (novo) ou manter a data (edição). */
  releaseAt?: string;
  positions: LessonDraft["positions"];
  videos: LessonDraft["videos"];
}

export async function saveBonus(draft: BonusDraft): Promise<string> {
  let id: string;
  if (isDemo) {
    id = await local(() => demo.demoSaveBonus(draft));
  } else {
    const p = {
      id: draft.id,
      title: draft.title,
      summary: draft.summary,
      // Sem data: novo bônus libera agora; na edição, mantém a data que já tinha.
      release_at: draft.releaseAt ?? (draft.id ? null : new Date().toISOString()),
      positions: draft.positions.map((pos) =>
        "id" in pos
          ? { id: pos.id }
          : { name: pos.name, category: pos.category, steps: pos.steps, common_mistakes: pos.commonMistakes },
      ),
      videos: draft.videos.map((v) => ({
        title: v.title,
        url: `https://youtu.be/${youTubeId(v.url)}`,
        position_index: v.positionIndex ?? null,
      })),
    };
    const { data, error } = await sb().rpc("save_bonus", { p });
    if (error) fail(error, "Não foi possível salvar o bônus. Tente de novo.");
    id = data as string;
  }
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: ["bonuses"] }),
    queryClient.invalidateQueries({ queryKey: ["positions"] }),
  ]);
  return id;
}

export async function deleteBonus(id: string) {
  if (isDemo) {
    await local(() => demo.demoDeleteBonus(id));
  } else {
    const { error } = await sb().from("bonuses").delete().eq("id", id);
    if (error) fail(error, "Não foi possível excluir o bônus.");
  }
  await queryClient.invalidateQueries({ queryKey: ["bonuses"] });
}

// ---------------------------------------------------------------------------
// Biblioteca do Método SEJJA (posições ensinadas nas aulas)
// ---------------------------------------------------------------------------

export async function fetchPositions(): Promise<Position[]> {
  if (isDemo) return local(demo.demoPositions);
  const { data, error } = await sb().from("positions").select("id, name, category, steps, common_mistakes").order("name");
  if (error) fail(error, "Não foi possível carregar as técnicas.");
  return (data as PositionRow[]).map(toPosition);
}

export function usePositions() {
  return useQuery({ queryKey: ["positions"], queryFn: fetchPositions });
}

// ---------------------------------------------------------------------------
// Anotações
// ---------------------------------------------------------------------------

async function fetchNotes(): Promise<Record<string, StudentNote>> {
  if (isDemo) return local(demo.demoNotes);
  const { data, error } = await sb().from("notes").select("lesson_id, text, updated_at");
  if (error) fail(error, "Não foi possível carregar as anotações.");
  return Object.fromEntries(
    (data as { lesson_id: string; text: string; updated_at: string }[]).map((n) => [
      n.lesson_id,
      { lessonId: n.lesson_id, text: n.text, updatedAt: n.updated_at },
    ]),
  );
}

export function useNotes() {
  return useQuery({ queryKey: ["notes"], queryFn: fetchNotes });
}

export async function saveNote(lessonId: string, text: string) {
  const userId = isDemo ? "" : await currentUserId();
  const { error } = isDemo
    ? await local(() => (demo.demoSaveNote(lessonId, text), { error: null }))
    : text.trim()
    ? await sb()
        .from("notes")
        .upsert({ user_id: userId, lesson_id: lessonId, text, updated_at: new Date().toISOString() }, { onConflict: "user_id,lesson_id" })
    : await sb().from("notes").delete().eq("lesson_id", lessonId).eq("user_id", userId);
  if (error) fail(error, "Não foi possível salvar a anotação.");
  queryClient.setQueryData<Record<string, StudentNote>>(["notes"], (old = {}) => {
    const next = { ...old };
    if (text.trim()) next[lessonId] = { lessonId, text, updatedAt: new Date().toISOString() };
    else delete next[lessonId];
    return next;
  });
}

// ---------------------------------------------------------------------------
// Favoritos (posições)
// ---------------------------------------------------------------------------

async function fetchFavorites(): Promise<string[]> {
  if (isDemo) return local(demo.demoFavorites);
  const { data, error } = await sb().from("favorites").select("position_id");
  if (error) fail(error, "Não foi possível carregar os favoritos.");
  return (data as { position_id: string }[]).map((f) => f.position_id);
}

export function useFavorites() {
  const q = useQuery({ queryKey: ["favorites"], queryFn: fetchFavorites });
  return q.data ?? [];
}

export async function toggleFavorite(positionId: string) {
  const favs = queryClient.getQueryData<string[]>(["favorites"]) ?? [];
  const on = favs.includes(positionId);
  // Atualiza na hora e desfaz se o banco recusar.
  queryClient.setQueryData<string[]>(["favorites"], on ? favs.filter((f) => f !== positionId) : [...favs, positionId]);
  if (isDemo) return local(() => demo.demoToggleFavorite(positionId));
  const userId = await currentUserId();
  const { error } = on
    ? await sb().from("favorites").delete().eq("position_id", positionId).eq("user_id", userId)
    : await sb().from("favorites").insert({ user_id: userId, position_id: positionId });
  if (error) {
    queryClient.setQueryData(["favorites"], favs);
    fail(error);
  }
}

// ---------------------------------------------------------------------------
// Dúvidas ao professor
// ---------------------------------------------------------------------------

type QuestionRow = {
  id: string;
  lesson_id: string | null;
  program_lesson_id: string | null;
  bonus_id: string | null;
  answer_seen_at: string | null;
  user_id: string;
  text: string;
  created_at: string;
  answer: string | null;
  answered_at: string | null;
  is_public: boolean;
  author: { name: string } | null;
};

async function fetchQuestions(): Promise<Question[]> {
  if (isDemo) return local(demo.demoQuestions);
  const { data, error } = await sb()
    .from("questions")
    .select(
      "id, lesson_id, program_lesson_id, bonus_id, user_id, text, created_at, answer, answered_at, is_public, answer_seen_at, author:profiles!questions_user_id_fkey (name)",
    )
    .order("created_at", { ascending: false });
  if (error) fail(error, "Não foi possível carregar as dúvidas.");
  return (data as unknown as QuestionRow[]).map((q) => ({
    id: q.id,
    lessonId: q.lesson_id,
    programLessonId: q.program_lesson_id,
    bonusId: q.bonus_id,
    userId: q.user_id,
    studentName: q.author?.name ?? null,
    text: q.text,
    createdAt: q.created_at,
    answer: q.answer,
    answeredAt: q.answered_at,
    isPublic: q.is_public,
    answerSeenAt: q.answer_seen_at,
  }));
}

/** Aluno: as próprias dúvidas e as respostas públicas. Professor: todas. */
export function useQuestions() {
  return useQuery({ queryKey: ["questions"], queryFn: fetchQuestions });
}

/** A dúvida pertence a esta aula, aula do programa ou bônus? */
export const questionIn = (q: Question, target: QuestionTarget) =>
  "lessonId" in target
    ? q.lessonId === target.lessonId
    : "programLessonId" in target
      ? q.programLessonId === target.programLessonId
      : q.bonusId === target.bonusId;

/** Respostas das dúvidas do próprio aluno que ele ainda não viu. */
export const unseenAnswers = (list: Question[], userId: string | undefined) =>
  list.filter((q) => q.userId === userId && q.answer && !q.answerSeenAt);

export async function sendQuestion(target: QuestionTarget, text: string) {
  if (isDemo) {
    await local(() => demo.demoSendQuestion(target, text));
    await queryClient.invalidateQueries({ queryKey: ["questions"] });
    return;
  }
  const userId = await currentUserId();
  const source =
    "lessonId" in target
      ? { lesson_id: target.lessonId }
      : "programLessonId" in target
        ? { program_lesson_id: target.programLessonId }
        : { bonus_id: target.bonusId };
  const { error } = await sb().from("questions").insert({ ...source, user_id: userId, text });
  if (error) fail(error, "Não foi possível enviar a dúvida.");
  await queryClient.invalidateQueries({ queryKey: ["questions"] });
}

export async function answerQuestion(id: string, answer: string, isPublic: boolean) {
  if (isDemo) {
    await local(() => demo.demoAnswerQuestion(id, answer, isPublic));
    await queryClient.invalidateQueries({ queryKey: ["questions"] });
    return;
  }
  const userId = await currentUserId();
  const trimmed = answer.trim();
  const { error } = await sb()
    .from("questions")
    .update({
      answer: trimmed || null,
      answered_by: trimmed ? userId : null,
      answered_at: trimmed ? new Date().toISOString() : null,
      is_public: trimmed ? isPublic : false,
    })
    .eq("id", id);
  if (error) fail(error, "Não foi possível salvar a resposta.");
  await queryClient.invalidateQueries({ queryKey: ["questions"] });
}

/** O aluno viu as respostas das suas dúvidas: some o aviso do Início. */
export async function markAnswersSeen() {
  if (isDemo) {
    await local(demo.demoMarkAnswersSeen);
  } else {
    const { error } = await sb().rpc("mark_answers_seen");
    if (error) return; // só o aviso deixa de sumir; não interrompe a tela
  }
  await queryClient.invalidateQueries({ queryKey: ["questions"] });
}

export async function deleteQuestion(id: string) {
  if (isDemo) {
    await local(() => demo.demoDeleteQuestion(id));
    await queryClient.invalidateQueries({ queryKey: ["questions"] });
    return;
  }
  const { error } = await sb().from("questions").delete().eq("id", id);
  if (error) fail(error, "Não foi possível excluir a dúvida.");
  await queryClient.invalidateQueries({ queryKey: ["questions"] });
}

// ---------------------------------------------------------------------------
// Pesquisa por aula
// ---------------------------------------------------------------------------

async function fetchFeedback(): Promise<Record<string, LessonFeedback>> {
  if (isDemo) return local(demo.demoFeedback);
  const { data, error } = await sb().from("lesson_feedback").select("lesson_id, level, position_ids, comment");
  if (error) fail(error, "Não foi possível carregar suas respostas.");
  return Object.fromEntries(
    (data as { lesson_id: string; level: ClarityLevel; position_ids: string[]; comment: string | null }[]).map((f) => [
      f.lesson_id,
      { lessonId: f.lesson_id, level: f.level, positionIds: f.position_ids ?? [], comment: f.comment },
    ]),
  );
}

export function useFeedback() {
  return useQuery({ queryKey: ["feedback"], queryFn: fetchFeedback });
}

export async function saveFeedback(f: LessonFeedback) {
  if (isDemo) {
    await local(() => demo.demoSaveFeedback(f));
    queryClient.setQueryData<Record<string, LessonFeedback>>(["feedback"], (old = {}) => ({ ...old, [f.lessonId]: f }));
    await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    return;
  }
  const userId = await currentUserId();
  const { error } = await sb()
    .from("lesson_feedback")
    .upsert(
      {
        user_id: userId,
        lesson_id: f.lessonId,
        level: f.level,
        position_ids: f.level === "bem" ? [] : f.positionIds,
        comment: f.comment?.trim() || null,
      },
      { onConflict: "user_id,lesson_id" },
    );
  if (error) fail(error, "Não foi possível enviar sua resposta.");
  queryClient.setQueryData<Record<string, LessonFeedback>>(["feedback"], (old = {}) => ({ ...old, [f.lessonId]: f }));
}

// ---------------------------------------------------------------------------
// Pesquisa mensal da academia
// ---------------------------------------------------------------------------

async function fetchSurvey(): Promise<MonthlySurvey | null> {
  if (isDemo) return local(demo.demoSurvey);
  const { data, error } = await sb().rpc("current_survey");
  if (error) fail(error, "Não foi possível carregar a pesquisa.");
  const row = (data as { id: string; month: string; rotating_question: string; answered: boolean }[])[0];
  return row ? { id: row.id, month: row.month, rotatingQuestion: row.rotating_question, answered: row.answered } : null;
}

export function useMonthlySurvey() {
  return useQuery({ queryKey: ["survey"], queryFn: fetchSurvey, staleTime: 10 * 60_000 });
}

export async function sendSurvey(r: {
  surveyId: string;
  score: number;
  improve: string;
  rotatingAnswer: string;
  canContact: boolean;
}) {
  if (isDemo) {
    await local(() => demo.demoSendSurvey(r));
    queryClient.setQueryData<MonthlySurvey | null>(["survey"], (old) => (old ? { ...old, answered: true } : old));
    await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    return;
  }
  const userId = await currentUserId();
  const { error } = await sb().from("survey_responses").insert({
    user_id: userId,
    survey_id: r.surveyId,
    score: r.score,
    improve: r.improve.trim() || null,
    rotating_answer: r.rotatingAnswer.trim() || null,
    can_contact: r.canContact,
  });
  if (error && error.code !== "23505") fail(error, "Não foi possível enviar a pesquisa.");
  queryClient.setQueryData<MonthlySurvey | null>(["survey"], (old) => (old ? { ...old, answered: true } : old));
}

// ---------------------------------------------------------------------------
// Painel de pesquisa (professores e admin): só agregados
// ---------------------------------------------------------------------------

export interface SurveyDashboard {
  lessons: LessonClarity[];
  positions: PositionClarity[];
  comments: FeedbackComment[];
  coaches: CoachClarity[];
  months: SurveySummary[];
  monthComments: SurveyComment[];
}

const num = (v: unknown) => Number(v ?? 0);

async function fetchDashboard(): Promise<SurveyDashboard> {
  if (isDemo) return local(demo.demoDashboard);
  const [lc, pc, fc, cc, ss, sc] = await Promise.all([
    sb().from("lesson_clarity").select("*").order("first_date", { ascending: false }),
    sb().from("position_clarity").select("*").order("confused", { ascending: false }).limit(10),
    sb().from("lesson_feedback_comments").select("*").order("created_at", { ascending: false }).limit(30),
    sb().from("coach_clarity").select("*"),
    sb().from("survey_summary").select("*").order("month", { ascending: false }).limit(12),
    sb().from("survey_comments").select("*").order("created_at", { ascending: false }).limit(50),
  ]);
  const err = [lc, pc, fc, cc, ss, sc].find((r) => r.error)?.error;
  if (err) fail(err, "Não foi possível carregar a pesquisa.");
  type Row = Record<string, unknown>;
  return {
    lessons: (lc.data as Row[]).map((r) => ({
      lessonId: String(r.lesson_id),
      theme: String(r.theme),
      coach: String(r.coach),
      firstDate: (r.first_date as string) ?? null,
      responses: num(r.responses),
      bem: num(r.bem),
      parte: num(r.parte),
      nao: num(r.nao),
    })),
    positions: (pc.data as Row[]).map((r) => ({
      positionId: String(r.position_id),
      name: String(r.name),
      category: String(r.category),
      confused: num(r.confused),
    })),
    comments: (fc.data as Row[]).map((r) => ({
      lessonId: String(r.lesson_id),
      theme: String(r.theme),
      level: r.level as ClarityLevel,
      comment: String(r.comment),
      createdAt: String(r.created_at),
    })),
    coaches: (cc.data as Row[]).map((r) => ({ coach: String(r.coach), responses: num(r.responses), bem: num(r.bem) })),
    months: (ss.data as Row[]).map((r) => ({
      surveyId: String(r.survey_id),
      month: String(r.month),
      rotatingQuestion: String(r.rotating_question),
      responses: num(r.responses),
      promoters: num(r.promoters),
      passives: num(r.passives),
      detractors: num(r.detractors),
      avgScore: r.avg_score == null ? null : Number(r.avg_score),
    })),
    monthComments: (sc.data as Row[]).map((r) => ({
      surveyId: String(r.survey_id),
      month: String(r.month),
      score: num(r.score),
      improve: (r.improve as string) ?? null,
      rotatingAnswer: (r.rotating_answer as string) ?? null,
      createdAt: String(r.created_at),
      contactName: (r.contact_name as string) ?? null,
      contactEmail: (r.contact_email as string) ?? null,
    })),
  };
}

export function useSurveyDashboard() {
  return useQuery({ queryKey: ["dashboard"], queryFn: fetchDashboard });
}

// ---------------------------------------------------------------------------
// Acessos (admin)
// ---------------------------------------------------------------------------

async function fetchAccess(): Promise<AccessEntry[]> {
  if (isDemo) return local(demo.demoAccess);
  const { data, error } = await sb().rpc("access_list");
  if (error) fail(error, "Não foi possível carregar a lista de acessos.");
  return (
    data as { email: string; name: string | null; role: Role; joined_at: string | null; last_seen_at: string | null }[]
  ).map((r) => ({ email: r.email, name: r.name, role: r.role, joinedAt: r.joined_at, lastSeenAt: r.last_seen_at }));
}

export function useAccessList() {
  return useQuery({ queryKey: ["access"], queryFn: fetchAccess });
}

/** Inclui ou atualiza e-mails autorizados. */
export async function upsertAccess(rows: { email: string; name: string | null; role: Role }[]) {
  if (isDemo) {
    await local(() => demo.demoUpsertAccess(rows));
    await queryClient.invalidateQueries({ queryKey: ["access"] });
    return;
  }
  const { error } = await sb()
    .from("allowed_emails")
    .upsert(
      rows.map((r) => ({ email: r.email.trim().toLowerCase(), name: r.name?.trim() || null, role: r.role })),
      { onConflict: "email" },
    );
  if (error) fail(error, "Não foi possível salvar a lista.");
  await queryClient.invalidateQueries({ queryKey: ["access"] });
}

export async function setAccessRole(email: string, role: Role) {
  if (isDemo) {
    await local(() => demo.demoSetAccessRole(email, role));
    await queryClient.invalidateQueries({ queryKey: ["access"] });
    return;
  }
  const { error } = await sb().from("allowed_emails").update({ role }).eq("email", email);
  if (error) fail(error, "Não foi possível alterar o perfil.");
  await queryClient.invalidateQueries({ queryKey: ["access"] });
}

export async function removeAccess(email: string) {
  if (isDemo) {
    await local(() => demo.demoRemoveAccess(email));
    await queryClient.invalidateQueries({ queryKey: ["access"] });
    return;
  }
  const { error } = await sb().from("allowed_emails").delete().eq("email", email);
  if (error) fail(error, "Não foi possível remover o acesso.");
  await queryClient.invalidateQueries({ queryKey: ["access"] });
}
