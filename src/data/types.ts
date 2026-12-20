// Tipos dos dados do app. A configuração da casa fica em ./config.ts;
// o conteúdo (aulas, posições, anotações, dúvidas, pesquisas) vem do banco (src/lib/data.ts).

/** Data no formato ISO curto: "AAAA-MM-DD". */
export type IsoDate = string;

export interface Academy {
  name: string;
  tagline: string;
  address: string;
  instagram: string;
  /** Link externo para o Next Fit (check-in, contrato, pagamento, presenças, graus). */
  nextFitUrl: string;
}

/** Horário fixo da grade semanal. */
export interface ScheduleSlot {
  /** 1 = segunda ... 6 = sábado. */
  weekday: number;
  time: string; // "19:30"
  end: string; // "20:30"
  name: string; // "Jiu-Jítsu Adultos"
  /** Professores da turma (nomes de `coaches` em src/data/config.ts). */
  coaches?: string[];
}

/** Horário da grade numa data concreta (usado em "Próximas aulas"). */
export interface ClassSession {
  date: IsoDate;
  time: string;
  end: string;
  name: string;
  coaches?: string[];
}

export interface Principle {
  /** Sempre no formato "Seja X". */
  title: string;
  /** Segunda linha do fundamento (nem todos têm). */
  text?: string;
}

/** Categorias do Método SEJJA. */
export type PositionCategory =
  | "Base"
  | "Guarda"
  | "Passagem"
  | "Raspagem"
  | "Controle"
  | "Finalização"
  | "Defesa";

/** Posição/técnica da biblioteca do Método SEJJA. Nasce no registro de uma aula. */
export interface Position {
  id: string;
  name: string;
  category: PositionCategory;
  steps: string[];
  commonMistakes: string[];
}

export interface LessonVideo {
  id: string;
  title: string;
  /** Link do YouTube (vídeo "não listado"). */
  src: string;
  positionId?: string;
}

/** Um dia e turma em que a aula foi dada. */
export interface LessonSession {
  id: string;
  date: IsoDate;
  time: string;
  className: string;
}

/** Registro do que foi ensinado (diário de aulas). O mesmo tema pode ser dado em vários dias e turmas. */
export interface Lesson {
  id: string;
  theme: string;
  summary: string;
  coach: string;
  createdBy: string | null;
  /** Da mais recente para a mais antiga. */
  sessions: LessonSession[];
  /** Na ordem em que foram ensinadas. */
  positions: Position[];
  videos: LessonVideo[];
}

/** Uma ocorrência de aula no diário (aula × dia/turma). */
export interface LessonEntry {
  key: string;
  lesson: Lesson;
  session: LessonSession;
}

/** Anotação do aluno sobre uma aula. */
export interface StudentNote {
  lessonId: string;
  text: string;
  updatedAt: string; // ISO completo
}

/** Dúvida enviada ao professor a partir de uma aula. */
/** Onde a dúvida foi feita: aula do Diário, aula do programa ou bônus. */
export type QuestionTarget = { lessonId: string } | { programLessonId: string } | { bonusId: string };

export interface Question {
  id: string;
  /** Uma origem só: aula do Diário, aula do programa ou bônus. */
  lessonId: string | null;
  programLessonId: string | null;
  bonusId: string | null;
  userId: string;
  /** Só aparece para professores. */
  studentName: string | null;
  text: string;
  createdAt: string;
  answer: string | null;
  answeredAt: string | null;
  /** Resposta visível para todos os alunos na página da aula. */
  isPublic: boolean;
  /** Quando o aluno viu a resposta (null = aviso no Início). */
  answerSeenAt: string | null;
}

export type Role = "aluno" | "professor" | "admin";

/** Usuário conectado. */
export interface Session {
  id: string;
  email: string;
  name: string;
  role: Role;
}

export const isStaff = (s: Session | null | undefined) => s?.role === "professor" || s?.role === "admin";

// ---------------------------------------------------------------------------
// Pesquisa de satisfação
// ---------------------------------------------------------------------------

export type ClarityLevel = "bem" | "parte" | "nao";

export interface LessonFeedback {
  lessonId: string;
  level: ClarityLevel;
  positionIds: string[];
  comment: string | null;
}

export interface MonthlySurvey {
  id: string;
  month: IsoDate;
  rotatingQuestion: string;
  answered: boolean;
}

export interface LessonClarity {
  lessonId: string;
  theme: string;
  coach: string;
  firstDate: IsoDate | null;
  responses: number;
  bem: number;
  parte: number;
  nao: number;
}

export interface PositionClarity {
  positionId: string;
  name: string;
  category: string;
  confused: number;
}

export interface FeedbackComment {
  lessonId: string;
  theme: string;
  level: ClarityLevel;
  comment: string;
  createdAt: string;
}

export interface CoachClarity {
  coach: string;
  responses: number;
  bem: number;
}

export interface SurveySummary {
  surveyId: string;
  month: IsoDate;
  rotatingQuestion: string;
  responses: number;
  promoters: number;
  passives: number;
  detractors: number;
  avgScore: number | null;
}

export interface SurveyComment {
  surveyId: string;
  month: IsoDate;
  score: number;
  improve: string | null;
  rotatingAnswer: string | null;
  createdAt: string;
  contactName: string | null;
  contactEmail: string | null;
}

/** Linha da lista de acessos (admin). */
export interface AccessEntry {
  email: string;
  name: string | null;
  role: Role;
  joinedAt: string | null;
  lastSeenAt: string | null;
}

/** Seção do Manual do aluno (conteúdo em src/data/manual.ts). */
export interface ManualSection {
  id: string;
  title: string;
  /** Uma linha sobre o que a seção cobre. */
  summary: string;
  /** Parágrafos do texto. Vazio enquanto os professores não enviam o texto. */
  body?: string[];
  /** Itens com termo em destaque, depois de `body` (ex.: o que conta na graduação). */
  points?: { term: string; text: string }[];
  /** Parágrafos depois de `points`. */
  closing?: string[];
  /** Regras numeradas, em grupos (ex.: Regras do tatame). A numeração segue entre os grupos. */
  rules?: { group: string; items: string[] }[];
  /** Conteúdo ilustrado próprio no lugar do texto (ex.: faixas da graduação). */
  component?: "graduation" | "code";
}

/** Semana do programa de 16 semanas do Método SEJJA (src/data/program.ts). */
export interface ProgramWeek {
  n: number;
  theme: string;
  description: string;
  /** Semanas de passagem, em destaque. */
  highlight?: boolean;
}

/** Aula gravada do programa: aula 1, 2 ou 3 de uma semana de um ciclo. */
export interface ProgramLesson {
  id: string;
  cycle: number;
  week: number;
  aula: number;
  title: string;
  summary: string;
  /** Quando abre para os alunos (ISO com fuso), calculado da grade ao salvar. */
  releaseAt: string;
  positions: Position[];
  videos: LessonVideo[];
}

/** Fundamento: posição básica fixa da biblioteca, sempre aberta. */
export interface Fundamental {
  position: Position;
  ord: number;
  videoUrl: string | null;
}

/** Posição bônus: conteúdo extra, liberado em releaseAt e salvo para sempre. */
export interface Bonus {
  id: string;
  title: string;
  summary: string;
  /** ISO com fuso (ex.: 2027-01-15T18:00:00-03:00). */
  releaseAt: string;
  positions: Position[];
  videos: LessonVideo[];
}

export interface ProgramBlock {
  title: string;
  weeks: ProgramWeek[];
}
