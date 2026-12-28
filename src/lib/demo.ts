"use client";

// Modo demonstração: sem Supabase configurado, o app guarda tudo no próprio aparelho
// (localStorage), começando com o conteúdo de exemplo de src/data/demo-content.ts.
// Mesmas operações de src/lib/data.ts, para as telas não mudarem.

import { DEMO_VERSION, demoSeed, type DemoDb, type DemoProgramLesson } from "@/data/demo-content";
import type {
  AccessEntry,
  Bonus,
  Fundamental,
  Lesson,
  LessonFeedback,
  MonthlySurvey,
  Position,
  ProgramLesson,
  Question,
  QuestionTarget,
  Role,
  Session,
  StudentNote,
} from "@/data/types";
import type { BonusDraft, FundamentalDraft, LessonDraft, ProgramLessonDraft, SurveyDashboard } from "./data";
import { nowInRio } from "./dates";
import { lessonKey, lessonReleaseOf } from "./program";
import { programStartCycle } from "@/data/program";
import { youTubeId } from "./youtube";

const DB_KEY = "sejja.demo.db";
const SESSION_KEY = "sejja.demo.session";

// ---------------------------------------------------------------------------
// Armazenamento
// ---------------------------------------------------------------------------

// Turmas da grade antiga, renomeadas na migração.
const OLD_CLASSES: Record<string, string> = {
  "SEJJA Training": "Jiu-Jítsu Adultos",
  "SEJJA Flow": "Jiu-Jítsu Adultos",
  "SEJJA No-Gi": "Jiu-Jítsu No Gi",
  "SEJJA Women": "Feminino",
  "SEJJA Rounds": "Open Mat",
  "SEJJA Open": "Open Mat",
};

/** Posição criada no aparelho (id("p"): "p-<data em base 36>-<5 letras>"), não um exemplo. */
function createdHere(positionId: string): boolean {
  const m = /^p-([0-9a-z]{8})-([0-9a-z]{5})$/.exec(positionId);
  if (!m) return false;
  const t = parseInt(m[1], 36);
  return t > 1.6e12 && t < 2.5e12;
}

// Acessos de exemplo das versões anteriores que saíram da lista.
const OLD_SAMPLE_EMAILS = ["rogerio@exemplo.com"];

// Bônus de exemplo das versões anteriores.
const OLD_SAMPLE_BONUSES = new Set(["b-ezequiel", "b-berimbolo"]);

type OldDb = Omit<DemoDb, "program" | "fundamentals"> & {
  program?: Record<string, { summary: string; positionIds: string[]; videos: DemoProgramLesson["videos"] } & Partial<DemoProgramLesson>>;
  fundamentals?: DemoDb["fundamentals"];
};

/**
 * Exemplos de uma versão anterior: saem, e fica o que foi criado no aparelho (aulas do
 * diário, bônus, aulas do programa, as posições usadas por eles, anotações, favoritos,
 * dúvidas, pesquisas, respostas e acessos).
 */
function migrate(old: OldDb): DemoDb {
  const db = demoSeed(nowInRio().date);
  const version = old.version ?? 1;
  const mine = (old.lessons ?? []).filter((l) => l.createdBy);
  const keep = new Set(mine.map((l) => l.id));
  for (const l of mine) for (const s of l.sessions) s.className = OLD_CLASSES[s.className] ?? s.className;

  // Programa. Até a versão 7, o ciclo que começou em 2/11/2026 era o Ciclo 2 e havia um
  // Ciclo 1 retroativo: as aulas dele saem e as outras descem um número.
  // A partir da versão 6, aulas ("c-n-a"): continuam. Antes, conteúdo único por semana
  // ("c-n"; na versão 3, só "n", do ciclo de 2/11): fica só o que foi gravado no aparelho
  // (com vídeo ou posição criada nele), como a Aula 1 da semana.
  const renumber = (c: number) => (version >= 8 ? c : c - 1);
  const program: DemoDb["program"] = {};
  for (const [key, w] of Object.entries(old.program ?? {})) {
    const parts = key.split("-").map(Number);
    if (version >= 6) {
      const cycle = renumber(parts[0]);
      if (cycle < 1) continue;
      program[lessonKey(cycle, parts[1], parts[2])] = w as DemoProgramLesson;
      continue;
    }
    if (!w.videos?.length && !w.positionIds?.some(createdHere)) continue;
    const [cycle, week] = parts.length === 1 ? [programStartCycle, parts[0]] : [renumber(parts[0]), parts[1]];
    if (cycle < 1) continue;
    program[lessonKey(cycle, week, 1)] = {
      id: id("pl"),
      title: "",
      summary: w.summary ?? "",
      releaseAt: lessonReleaseOf(cycle, week, 1).iso,
      positionIds: w.positionIds ?? [],
      videos: w.videos ?? [],
    };
  }
  const bonuses = (old.bonuses ?? []).filter((b) => !OLD_SAMPLE_BONUSES.has(b.id));
  const fundamentals = version >= 6 && old.fundamentals ? old.fundamentals : db.fundamentals;

  const used = new Set([
    ...mine.flatMap((l) => l.positionIds),
    ...Object.values(program).flatMap((w) => w.positionIds),
    ...bonuses.flatMap((b) => b.positionIds),
    ...fundamentals.map((f) => f.positionId),
  ]);
  const seedIds = new Set(db.positions.map((p) => p.id));
  const extraPositions = (old.positions ?? []).filter((p) => used.has(p.id) && !seedIds.has(p.id));
  // Fundamentos já editados no aparelho mantêm o que foi preenchido.
  const positions = db.positions.map((p) => (old.positions ?? []).find((o) => o.id === p.id) ?? p);

  const notes: DemoDb["notes"] = {};
  for (const [user, byLesson] of Object.entries(old.notes ?? {})) {
    const kept = Object.fromEntries(Object.entries(byLesson).filter(([lessonId]) => keep.has(lessonId)));
    if (Object.keys(kept).length) notes[user] = kept;
  }
  const validPositions = new Set([...seedIds, ...extraPositions.map((p) => p.id)]);
  const favorites: DemoDb["favorites"] = {};
  for (const [user, favs] of Object.entries(old.favorites ?? {})) {
    const kept = favs.filter((f) => validPositions.has(f));
    if (kept.length) favorites[user] = kept;
  }
  // Acessos de exemplo (de agora e das versões anteriores) vêm só da carga nova.
  const seedUsers = new Set([...db.access.map((a) => a.email), ...OLD_SAMPLE_EMAILS]);

  return {
    ...db,
    positions: [...positions, ...extraPositions],
    program,
    fundamentals,
    bonuses,
    lessons: mine,
    notes,
    favorites,
    questions: (old.questions ?? []).filter(
      (q) =>
        (q.lessonId && keep.has(q.lessonId)) ||
        (q.programLessonId && Object.values(program).some((l) => l.id === q.programLessonId)) ||
        (q.bonusId && bonuses.some((b) => b.id === q.bonusId)),
    ),
    feedback: (old.feedback ?? []).filter((f) => keep.has(f.lessonId)),
    surveyResponses: [...db.surveyResponses, ...(old.surveyResponses ?? []).filter((r) => !seedUsers.has(r.userId))],
    access: [...db.access, ...(old.access ?? []).filter((a) => !seedUsers.has(a.email))],
  };
}

function load(): DemoDb {
  const raw = window.localStorage.getItem(DB_KEY);
  if (raw) {
    try {
      const db = JSON.parse(raw) as DemoDb;
      if ((db.version ?? 1) >= DEMO_VERSION) return db;
      const migrated = migrate(db as unknown as OldDb);
      save(migrated);
      return migrated;
    } catch {
      /* recomeça abaixo */
    }
  }
  const db = demoSeed(nowInRio().date);
  save(db);
  return db;
}

function save(db: DemoDb) {
  window.localStorage.setItem(DB_KEY, JSON.stringify(db));
}

function update<T>(fn: (db: DemoDb) => T): T {
  const db = load();
  const out = fn(db);
  save(db);
  return out;
}

const id = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
const nowIso = () => new Date().toISOString();

function me(): Session {
  const s = getDemoSession();
  if (!s) throw new Error("Sessão encerrada. Entre de novo.");
  return s;
}
const staff = (s: Session) => s.role === "professor" || s.role === "admin";

// ---------------------------------------------------------------------------
// Sessão (entrada simples, sem código)
// ---------------------------------------------------------------------------

const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cachedSession: Session | null = null;

export function subscribeDemoSession(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function getDemoSession(): Session | null {
  const raw = window.localStorage.getItem(SESSION_KEY);
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      cachedSession = raw ? (JSON.parse(raw) as Session) : null;
    } catch {
      cachedSession = null;
    }
  }
  return cachedSession;
}

const notify = () => listeners.forEach((l) => l());

export function demoSignIn(name: string, email: string, role: Role) {
  const session: Session = { id: email, email, name, role };
  update((db) => {
    const entry = db.access.find((a) => a.email === email);
    if (entry) {
      entry.name = name;
      entry.role = role;
      entry.joinedAt ??= nowIso();
      entry.lastSeenAt = nowIso();
    } else {
      db.access.push({ email, name, role, joinedAt: nowIso(), lastSeenAt: nowIso() });
    }
  });
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  notify();
}

export function demoSignOut() {
  window.localStorage.removeItem(SESSION_KEY);
  notify();
}

/** Apaga tudo o que foi feito na demonstração e volta ao conteúdo de exemplo. */
export function demoReset() {
  window.localStorage.removeItem(DB_KEY);
  window.localStorage.removeItem("sejja.survey.dismissed");
  demoSignOut();
}

// ---------------------------------------------------------------------------
// Aulas e posições
// ---------------------------------------------------------------------------

export function demoLessons(): Lesson[] {
  const db = load();
  const byId = Object.fromEntries(db.positions.map((p) => [p.id, p]));
  return db.lessons.map((l) => ({
    id: l.id,
    theme: l.theme,
    summary: l.summary,
    coach: l.coach,
    createdBy: l.createdBy,
    sessions: [...l.sessions].sort((a, b) => b.date.localeCompare(a.date) || b.time.localeCompare(a.time)),
    positions: l.positionIds.map((pid) => byId[pid]).filter(Boolean),
    videos: l.videos,
  }));
}

const isOpen = (releaseAt: string) => Date.now() >= Date.parse(releaseAt);

/** Chaves "ciclo-semana-aula" que o usuário pode ver: professores todas; alunos só as abertas. */
function visibleProgram(db: DemoDb, user: Session | null): string[] {
  return Object.keys(db.program).filter((k) => (user && staff(user)) || isOpen(db.program[k].releaseAt));
}

export function demoPositions(): Position[] {
  const db = load();
  const user = getDemoSession();
  let list = db.positions;
  // Como o RLS do banco: o aluno vê os fundamentos e as posições de aulas do diário, de
  // aulas do programa já abertas e de bônus já liberados.
  if (!user || !staff(user)) {
    const ok = new Set([
      ...db.fundamentals.map((f) => f.positionId),
      ...db.lessons.flatMap((l) => l.positionIds),
      ...visibleProgram(db, user).flatMap((k) => db.program[k].positionIds),
      ...db.bonuses.filter((b) => isOpen(b.releaseAt)).flatMap((b) => b.positionIds),
    ]);
    list = list.filter((p) => ok.has(p.id));
  }
  return [...list].sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
}

export function demoProgramLessons(): Record<string, ProgramLesson> {
  const db = load();
  const byId = Object.fromEntries(db.positions.map((p) => [p.id, p]));
  return Object.fromEntries(
    visibleProgram(db, getDemoSession()).map((k) => {
      const l = db.program[k];
      const [cycle, week, aula] = k.split("-").map(Number);
      return [
        k,
        {
          id: l.id,
          cycle,
          week,
          aula,
          title: l.title,
          summary: l.summary,
          releaseAt: l.releaseAt,
          positions: l.positionIds.map((pid) => byId[pid]).filter(Boolean),
          videos: l.videos,
        },
      ];
    }),
  );
}

export function demoSaveProgramLesson(draft: ProgramLessonDraft, releaseAt: string) {
  if (!staff(me())) throw new Error("Você não tem permissão para esta ação.");
  update((db) => {
    const positionIds = draft.positions.map((p) => {
      if ("id" in p) return p.id;
      const created: Position = { id: id("p"), name: p.name, category: p.category, steps: p.steps, commonMistakes: p.commonMistakes };
      db.positions.push(created);
      return created.id;
    });
    const key = lessonKey(draft.cycle, draft.week, draft.aula);
    db.program[key] = {
      id: db.program[key]?.id ?? id("pl"),
      title: draft.title,
      summary: draft.summary,
      releaseAt,
      positionIds: [...new Set(positionIds)],
      videos: draft.videos.map((v) => ({
        id: id("v"),
        title: v.title,
        src: `https://youtu.be/${youTubeId(v.url)}`,
        positionId: v.positionIndex !== undefined ? positionIds[v.positionIndex] : undefined,
      })),
    };
  });
}

export function demoFundamentals(): Fundamental[] {
  const db = load();
  const byId = Object.fromEntries(db.positions.map((p) => [p.id, p]));
  return [...db.fundamentals]
    .sort((a, b) => a.ord - b.ord)
    .filter((f) => byId[f.positionId])
    .map((f) => ({ position: byId[f.positionId], ord: f.ord, videoUrl: f.videoUrl }));
}

export function demoSaveFundamental(draft: FundamentalDraft, videoUrl: string | null) {
  if (!staff(me())) throw new Error("Você não tem permissão para esta ação.");
  update((db) => {
    const fields = { name: draft.name.trim(), category: draft.category, steps: draft.steps, commonMistakes: draft.commonMistakes };
    const existing = draft.positionId ? db.positions.find((p) => p.id === draft.positionId) : undefined;
    let positionId: string;
    if (existing) {
      Object.assign(existing, fields);
      positionId = existing.id;
    } else {
      positionId = id("p");
      db.positions.push({ id: positionId, ...fields });
    }
    const f = db.fundamentals.find((x) => x.positionId === positionId);
    if (f) f.videoUrl = videoUrl;
    else db.fundamentals.push({ positionId, ord: Math.max(-1, ...db.fundamentals.map((x) => x.ord)) + 1, videoUrl });
  });
}

export function demoSaveLesson(draft: LessonDraft): string {
  const user = me();
  if (!staff(user)) throw new Error("Você não tem permissão para esta ação.");
  return update((db) => {
    const positionIds = draft.positions.map((p) => {
      if ("id" in p) return p.id;
      const created: Position = { id: id("p"), name: p.name, category: p.category, steps: p.steps, commonMistakes: p.commonMistakes };
      db.positions.push(created);
      return created.id;
    });
    const lessonId = draft.id ?? id("l");
    const lesson = {
      id: lessonId,
      theme: draft.theme,
      summary: draft.summary,
      coach: draft.coach,
      createdBy: draft.id ? (db.lessons.find((l) => l.id === draft.id)?.createdBy ?? user.id) : user.id,
      sessions: draft.sessions.map((s) => ({ id: id("s"), ...s })),
      positionIds: [...new Set(positionIds)],
      videos: draft.videos.map((v) => ({
        id: id("v"),
        title: v.title,
        src: `https://youtu.be/${youTubeId(v.url)}`,
        positionId: v.positionIndex !== undefined ? positionIds[v.positionIndex] : undefined,
      })),
    };
    const idx = db.lessons.findIndex((l) => l.id === lessonId);
    if (idx >= 0) db.lessons[idx] = lesson;
    else db.lessons.push(lesson);
    return lessonId;
  });
}

export function demoDeleteLesson(lessonId: string) {
  update((db) => {
    db.lessons = db.lessons.filter((l) => l.id !== lessonId);
    db.questions = db.questions.filter((q) => q.lessonId !== lessonId);
    db.feedback = db.feedback.filter((f) => f.lessonId !== lessonId);
    for (const notes of Object.values(db.notes)) delete notes[lessonId];
  });
}

// ---------------------------------------------------------------------------
// Anotações e favoritos (por usuário)
// ---------------------------------------------------------------------------

export function demoNotes(): Record<string, StudentNote> {
  const mine = load().notes[me().id] ?? {};
  return Object.fromEntries(Object.entries(mine).map(([lessonId, n]) => [lessonId, { lessonId, ...n }]));
}

export function demoSaveNote(lessonId: string, text: string) {
  const user = me();
  update((db) => {
    const mine = (db.notes[user.id] ??= {});
    if (text.trim()) mine[lessonId] = { text, updatedAt: nowIso() };
    else delete mine[lessonId];
  });
}

export function demoFavorites(): string[] {
  return load().favorites[me().id] ?? [];
}

export function demoToggleFavorite(positionId: string) {
  const user = me();
  update((db) => {
    const favs = db.favorites[user.id] ?? [];
    db.favorites[user.id] = favs.includes(positionId) ? favs.filter((f) => f !== positionId) : [...favs, positionId];
  });
}

// ---------------------------------------------------------------------------
// Dúvidas
// ---------------------------------------------------------------------------

export function demoQuestions(): Question[] {
  const user = me();
  return load()
    .questions.filter((q) => staff(user) || q.userId === user.id || (q.isPublic && q.answer))
    .map((q) => ({
      ...q,
      programLessonId: q.programLessonId ?? null,
      bonusId: q.bonusId ?? null,
      answerSeenAt: q.answerSeenAt ?? null,
      studentName: staff(user) ? q.studentName : null,
    }))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function demoSendQuestion(target: QuestionTarget, text: string) {
  const user = me();
  update((db) => {
    // Como o RLS: o aluno só pergunta em aula do programa aberta e em bônus liberado.
    if (!staff(user)) {
      const lesson = "programLessonId" in target ? Object.values(db.program).find((l) => l.id === target.programLessonId) : null;
      const bonus = "bonusId" in target ? db.bonuses.find((b) => b.id === target.bonusId) : null;
      if (("programLessonId" in target && (!lesson || !isOpen(lesson.releaseAt))) || ("bonusId" in target && (!bonus || !isOpen(bonus.releaseAt))))
        throw new Error("Você não tem permissão para esta ação.");
    }
    db.questions.push({
      id: id("q"),
      lessonId: "lessonId" in target ? target.lessonId : null,
      programLessonId: "programLessonId" in target ? target.programLessonId : null,
      bonusId: "bonusId" in target ? target.bonusId : null,
      answerSeenAt: null,
      userId: user.id,
      studentName: user.name,
      text,
      createdAt: nowIso(),
      answer: null,
      answeredAt: null,
      isPublic: false,
    });
  });
}

export function demoMarkAnswersSeen() {
  const user = me();
  update((db) => {
    for (const q of db.questions) if (q.userId === user.id && q.answer && !q.answerSeenAt) q.answerSeenAt = nowIso();
  });
}

export function demoAnswerQuestion(questionId: string, answer: string, isPublic: boolean) {
  const trimmed = answer.trim();
  update((db) => {
    const q = db.questions.find((x) => x.id === questionId);
    if (!q) return;
    // Resposta nova ou editada: o aluno é avisado de novo.
    if ((trimmed || null) !== q.answer) q.answerSeenAt = null;
    q.answer = trimmed || null;
    q.answeredAt = trimmed ? nowIso() : null;
    q.isPublic = trimmed ? isPublic : false;
  });
}

export function demoDeleteQuestion(questionId: string) {
  update((db) => {
    db.questions = db.questions.filter((q) => q.id !== questionId);
  });
}

// ---------------------------------------------------------------------------
// Pesquisas
// ---------------------------------------------------------------------------

export function demoFeedback(): Record<string, LessonFeedback> {
  const user = me();
  return Object.fromEntries(
    load()
      .feedback.filter((f) => f.userId === user.id)
      .map((f) => [f.lessonId, { lessonId: f.lessonId, level: f.level, positionIds: f.positionIds, comment: f.comment }]),
  );
}

export function demoSaveFeedback(f: LessonFeedback) {
  const user = me();
  update((db) => {
    db.feedback = db.feedback.filter((x) => !(x.userId === user.id && x.lessonId === f.lessonId));
    db.feedback.push({
      userId: user.id,
      lessonId: f.lessonId,
      level: f.level,
      positionIds: f.level === "bem" ? [] : f.positionIds,
      comment: f.comment?.trim() || null,
      createdAt: nowIso(),
    });
  });
}

const ROTATING = [
  "O que você acha do ambiente da SEJJA (espaço, limpeza, organização)?",
  "Os horários das aulas atendem à sua rotina?",
  "Como você se sente acolhido pela equipe e pelos colegas?",
  "O que você acha da didática e do ritmo das aulas?",
  "O que te faria treinar mais vezes por semana?",
  "Como foi a sua evolução técnica nos últimos meses?",
];

export function demoSurvey(): MonthlySurvey | null {
  const user = me();
  const month = `${nowInRio().date.slice(0, 7)}-01`;
  const survey = update((db) => {
    let s = db.surveys.find((x) => x.month === month);
    if (!s) {
      s = { id: id("sv"), month, rotatingQuestion: ROTATING[Number(month.slice(5, 7)) % ROTATING.length] };
      db.surveys.push(s);
    }
    return s;
  });
  const answered = load().surveyResponses.some((r) => r.surveyId === survey.id && r.userId === user.id);
  return { ...survey, answered };
}

export function demoSendSurvey(r: { surveyId: string; score: number; improve: string; rotatingAnswer: string; canContact: boolean }) {
  const user = me();
  update((db) => {
    if (db.surveyResponses.some((x) => x.surveyId === r.surveyId && x.userId === user.id)) return;
    db.surveyResponses.push({
      userId: user.id,
      surveyId: r.surveyId,
      score: r.score,
      improve: r.improve.trim() || null,
      rotatingAnswer: r.rotatingAnswer.trim() || null,
      canContact: r.canContact,
      createdAt: nowIso(),
    });
  });
}

/** Mesmos agregados das views do banco. Na demonstração, todo professor vê todas as aulas. */
export function demoDashboard(): SurveyDashboard {
  const user = me();
  if (!staff(user)) throw new Error("Você não tem permissão para esta ação.");
  const db = load();
  const lessons = demoLessons();
  const byLesson = Object.fromEntries(lessons.map((l) => [l.id, l]));
  const posById = Object.fromEntries(db.positions.map((p) => [p.id, p]));

  const lessonRows = lessons
    .map((l) => {
      const f = db.feedback.filter((x) => x.lessonId === l.id);
      const firstDate = l.sessions.length ? [...l.sessions].map((s) => s.date).sort()[0] : null;
      return {
        lessonId: l.id,
        theme: l.theme,
        coach: l.coach,
        firstDate,
        responses: f.length,
        bem: f.filter((x) => x.level === "bem").length,
        parte: f.filter((x) => x.level === "parte").length,
        nao: f.filter((x) => x.level === "nao").length,
      };
    })
    .sort((a, b) => (b.firstDate ?? "").localeCompare(a.firstDate ?? ""));

  const confused = new Map<string, number>();
  for (const f of db.feedback) for (const pid of f.positionIds) confused.set(pid, (confused.get(pid) ?? 0) + 1);

  const coaches = new Map<string, { responses: number; bem: number }>();
  for (const f of db.feedback) {
    const l = byLesson[f.lessonId];
    if (!l) continue;
    const c = coaches.get(l.coach) ?? { responses: 0, bem: 0 };
    c.responses++;
    if (f.level === "bem") c.bem++;
    coaches.set(l.coach, c);
  }

  const names = Object.fromEntries(db.access.map((a) => [a.email, a.name]));
  const months = [...db.surveys].sort((a, b) => b.month.localeCompare(a.month));

  return {
    lessons: lessonRows,
    positions: [...confused.entries()]
      .filter(([pid]) => posById[pid])
      .map(([pid, n]) => ({ positionId: pid, name: posById[pid].name, category: posById[pid].category, confused: n }))
      .sort((a, b) => b.confused - a.confused),
    comments: db.feedback
      .filter((f) => f.comment && byLesson[f.lessonId])
      .map((f) => ({ lessonId: f.lessonId, theme: byLesson[f.lessonId].theme, level: f.level, comment: f.comment!, createdAt: f.createdAt }))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    coaches: user.role === "admin" ? [...coaches.entries()].map(([coach, c]) => ({ coach, ...c })) : [],
    months: months.map((s) => {
      const r = db.surveyResponses.filter((x) => x.surveyId === s.id);
      return {
        surveyId: s.id,
        month: s.month,
        rotatingQuestion: s.rotatingQuestion,
        responses: r.length,
        promoters: r.filter((x) => x.score >= 9).length,
        passives: r.filter((x) => x.score >= 7 && x.score <= 8).length,
        detractors: r.filter((x) => x.score <= 6).length,
        avgScore: r.length ? Math.round((r.reduce((sum, x) => sum + x.score, 0) / r.length) * 10) / 10 : null,
      };
    }),
    monthComments: db.surveyResponses
      .filter((r) => r.improve || r.rotatingAnswer)
      .map((r) => ({
        surveyId: r.surveyId,
        month: db.surveys.find((s) => s.id === r.surveyId)?.month ?? "",
        score: r.score,
        improve: r.improve,
        rotatingAnswer: r.rotatingAnswer,
        createdAt: r.createdAt,
        contactName: r.canContact ? (names[r.userId] ?? r.userId) : null,
        contactEmail: r.canContact ? r.userId : null,
      }))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  };
}

// ---------------------------------------------------------------------------
// Acessos
// ---------------------------------------------------------------------------

const ROLE_ORDER: Record<Role, number> = { admin: 0, professor: 1, aluno: 2 };

export function demoAccess(): AccessEntry[] {
  if (me().role !== "admin") return [];
  return [...load().access].sort(
    (a, b) => ROLE_ORDER[a.role] - ROLE_ORDER[b.role] || (a.name ?? a.email).localeCompare(b.name ?? b.email, "pt-BR"),
  );
}

export function demoUpsertAccess(rows: { email: string; name: string | null; role: Role }[]) {
  update((db) => {
    for (const r of rows) {
      const email = r.email.trim().toLowerCase();
      const entry = db.access.find((a) => a.email === email);
      if (entry) {
        entry.name = r.name?.trim() || entry.name;
        entry.role = r.role;
      } else db.access.push({ email, name: r.name?.trim() || null, role: r.role, joinedAt: null, lastSeenAt: null });
    }
  });
}

export function demoSetAccessRole(email: string, role: Role) {
  update((db) => {
    const entry = db.access.find((a) => a.email === email);
    if (entry) entry.role = role;
  });
}

export function demoRemoveAccess(email: string) {
  update((db) => {
    db.access = db.access.filter((a) => a.email !== email);
  });
}

// ---------------------------------------------------------------------------
// Posição bônus
// ---------------------------------------------------------------------------

export function demoBonuses(): Bonus[] {
  const db = load();
  const user = getDemoSession();
  const byId = Object.fromEntries(db.positions.map((p) => [p.id, p]));
  return db.bonuses
    .filter((b) => (user && staff(user)) || Date.now() >= Date.parse(b.releaseAt))
    .sort((a, b) => Date.parse(b.releaseAt) - Date.parse(a.releaseAt))
    .map((b) => ({
      id: b.id,
      title: b.title,
      summary: b.summary,
      releaseAt: b.releaseAt,
      positions: b.positionIds.map((pid) => byId[pid]).filter(Boolean),
      videos: b.videos,
    }));
}

export function demoSaveBonus(draft: BonusDraft): string {
  if (!staff(me())) throw new Error("Você não tem permissão para esta ação.");
  return update((db) => {
    const positionIds = draft.positions.map((p) => {
      if ("id" in p) return p.id;
      const created: Position = { id: id("p"), name: p.name, category: p.category, steps: p.steps, commonMistakes: p.commonMistakes };
      db.positions.push(created);
      return created.id;
    });
    const bonusId = draft.id ?? id("b");
    const existing = db.bonuses.find((b) => b.id === bonusId);
    const bonus = {
      id: bonusId,
      title: draft.title,
      summary: draft.summary,
      releaseAt: draft.releaseAt ?? existing?.releaseAt ?? new Date().toISOString(),
      positionIds: [...new Set(positionIds)],
      videos: draft.videos.map((v) => ({
        id: id("v"),
        title: v.title,
        src: `https://youtu.be/${youTubeId(v.url)}`,
        positionId: v.positionIndex !== undefined ? positionIds[v.positionIndex] : undefined,
      })),
    };
    db.bonuses = [...db.bonuses.filter((b) => b.id !== bonusId), bonus];
    return bonusId;
  });
}

export function demoDeleteBonus(bonusId: string) {
  if (!staff(me())) throw new Error("Você não tem permissão para esta ação.");
  update((db) => {
    db.bonuses = db.bonuses.filter((b) => b.id !== bonusId);
    db.questions = db.questions.filter((q) => q.bonusId !== bonusId);
  });
}
