// CONTEÚDO DE EXEMPLO — usado só no modo demonstração (sem Supabase configurado).
// Nunca vai para o banco. Nomes de alunos e e-mails são fictícios.
// Sem conteúdo técnico inventado: o diário, o programa e os bônus começam vazios, para os
// professores gravarem. Ficam só os nomes dos Fundamentos (a mesma carga do banco), a lista
// de acessos e a pesquisa mensal de exemplo.

import type { ClarityLevel, IsoDate, Position, Role } from "./types";
import { addDays } from "@/lib/dates";

export interface DemoLesson {
  id: string;
  theme: string;
  summary: string;
  coach: string;
  createdBy: string | null;
  sessions: { id: string; date: IsoDate; time: string; className: string }[];
  positionIds: string[];
  videos: { id: string; title: string; src: string; positionId?: string }[];
}

/** Versão do conteúdo de exemplo. Ao mudar, os aparelhos migram (src/lib/demo.ts). */
export const DEMO_VERSION = 7;

export interface DemoProgramLesson {
  id: string;
  title: string;
  summary: string;
  releaseAt: string;
  positionIds: string[];
  videos: { id: string; title: string; src: string; positionId?: string }[];
}

export interface DemoBonus {
  id: string;
  title: string;
  summary: string;
  releaseAt: string;
  positionIds: string[];
  videos: { id: string; title: string; src: string; positionId?: string }[];
}

export interface DemoDb {
  version?: number;
  positions: Position[];
  /** Aulas gravadas do programa, por "ciclo-semana-aula" (ex.: "2-8-1"). */
  program: Record<string, DemoProgramLesson>;
  /** Fundamentos: posições básicas fixas, em ordem. */
  fundamentals: { positionId: string; ord: number; videoUrl: string | null }[];
  /** Posições bônus (liberadas em releaseAt, salvas para sempre). */
  bonuses: DemoBonus[];
  lessons: DemoLesson[];
  notes: Record<string, Record<string, { text: string; updatedAt: string }>>;
  favorites: Record<string, string[]>;
  questions: {
    id: string;
    /** Uma origem só (dúvidas antigas têm só lessonId). */
    lessonId: string | null;
    programLessonId?: string | null;
    bonusId?: string | null;
    answerSeenAt?: string | null;
    userId: string;
    studentName: string;
    text: string;
    createdAt: string;
    answer: string | null;
    answeredAt: string | null;
    isPublic: boolean;
  }[];
  feedback: { userId: string; lessonId: string; level: ClarityLevel; positionIds: string[]; comment: string | null; createdAt: string }[];
  surveys: { id: string; month: IsoDate; rotatingQuestion: string }[];
  surveyResponses: {
    userId: string;
    surveyId: string;
    score: number;
    improve: string | null;
    rotatingAnswer: string | null;
    canContact: boolean;
    createdAt: string;
  }[];
  access: { email: string; name: string | null; role: Role; joinedAt: string | null; lastSeenAt: string | null }[];
}

/** Nomes dos Fundamentos, os mesmos da carga do banco. Os professores preenchem o resto. */
export const fundamentalNames = ["Postura e base", "Fuga de quadril", "Levantada técnica", "Rolamento", "Queda para trás"];

export const fundamentalPositions: Position[] = fundamentalNames.map((name, i) => ({
  id: `p-fund-${i + 1}`,
  name,
  category: "Base",
  steps: [],
  commonMistakes: [],
}));

export function demoSeed(today: IsoDate): DemoDb {
  const at = (n: number, time = "21:30") => `${addDays(today, -n)}T${time}:00-03:00`;
  const month = `${today.slice(0, 7)}-01`;
  const prevMonth = `${addDays(month, -1).slice(0, 7)}-01`;

  return {
    version: DEMO_VERSION,
    program: {},
    fundamentals: fundamentalPositions.map((p, i) => ({ positionId: p.id, ord: i, videoUrl: null })),
    bonuses: [],
    positions: [...fundamentalPositions],
    lessons: [],
    notes: {},
    favorites: {},
    questions: [],
    feedback: [],
    surveys: [
      { id: "sv-prev", month: prevMonth, rotatingQuestion: "Os horários das aulas atendem à sua rotina?" },
      { id: "sv-cur", month, rotatingQuestion: "O que você acha do ambiente da SEJJA (espaço, limpeza, organização)?" },
    ],
    surveyResponses: [
      { userId: "pedro@exemplo.com", surveyId: "sv-cur", score: 10, improve: "Mais aulas de No-Gi à noite.", rotatingAnswer: "Muito organizado.", canContact: false, createdAt: at(3) },
      { userId: "rafael@exemplo.com", surveyId: "sv-cur", score: 9, improve: "Uma aula aberta no domingo.", rotatingAnswer: null, canContact: true, createdAt: at(2) },
      { userId: "marina@exemplo.com", surveyId: "sv-cur", score: 6, improve: "O vestiário fica cheio às 19h.", rotatingAnswer: "Falta espaço no vestiário.", canContact: false, createdAt: at(1) },
      { userId: "pedro@exemplo.com", surveyId: "sv-prev", score: 9, improve: null, rotatingAnswer: null, canContact: false, createdAt: at(20) },
      { userId: "camila@exemplo.com", surveyId: "sv-prev", score: 8, improve: "Horário às 6h30 de sexta.", rotatingAnswer: null, canContact: false, createdAt: at(21) },
    ],
    access: [
      { email: "luiza@exemplo.com", name: "Luiza Duarte", role: "admin", joinedAt: at(20), lastSeenAt: at(0) },
      { email: "bernardo@exemplo.com", name: "Bernardo Ribeiro", role: "admin", joinedAt: at(20), lastSeenAt: at(1) },
      { email: "matheus@exemplo.com", name: "Matheus Nascimento", role: "professor", joinedAt: at(18), lastSeenAt: at(3) },
      { email: "ana@exemplo.com", name: "Ana Tanganelli", role: "professor", joinedAt: at(18), lastSeenAt: at(2) },
      { email: "fernando@exemplo.com", name: "Fernando Portella", role: "professor", joinedAt: at(18), lastSeenAt: at(1) },
      { email: "rafael@exemplo.com", name: "Rafael Monteiro", role: "aluno", joinedAt: at(15), lastSeenAt: at(0) },
      { email: "camila@exemplo.com", name: "Camila Duarte", role: "aluno", joinedAt: at(12), lastSeenAt: at(2) },
      { email: "pedro@exemplo.com", name: "Pedro Alves", role: "aluno", joinedAt: at(10), lastSeenAt: at(1) },
      { email: "marina@exemplo.com", name: "Marina Costa", role: "aluno", joinedAt: at(9), lastSeenAt: at(1) },
      { email: "tiago@exemplo.com", name: "Tiago Rocha", role: "aluno", joinedAt: null, lastSeenAt: null },
    ],
  };
}
