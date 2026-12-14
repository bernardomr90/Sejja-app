// Tipos dos dados do app. Os dados de exemplo ficam em ./mock.ts.

export type Belt = "branca" | "azul" | "roxa" | "marrom" | "preta";

/** Data no formato ISO curto: "AAAA-MM-DD". */
export type IsoDate = string;

export interface Academy {
  name: string;
  tagline: string;
  address: string;
  instagram: string;
  /** Link externo para o Next Fit (check-in, contrato, pagamento). */
  nextFitUrl: string;
}

export interface Student {
  firstName: string;
  fullName: string;
  belt: Belt;
  /** Grau atual dentro da faixa (0 a 4). */
  degree: number;
  memberSince: IsoDate;
}

export interface ClassSession {
  date: IsoDate;
  time: string; // "19:00"
  name: string; // "SEJJA Training"
  coach: string;
  durationMin: number;
}

export interface Principle {
  /** Sempre no formato "Seja X". */
  title: string;
  text: string;
  /** Uma ação concreta para a semana. */
  practice: string;
}

export interface CurriculumItem {
  id: string;
  title: string;
  done: boolean;
}

export interface CurriculumModule {
  id: string;
  title: string;
  items: CurriculumItem[];
}

export interface DegreeProgress {
  /** Grau que o aluno está buscando. */
  nextDegree: number;
  classesAttended: number;
  classesRequired: number;
  /** Currículo do Método Raiz exigido para o próximo grau. */
  curriculum: CurriculumModule[];
}

export interface WeeklyLesson {
  block: string; // "Bloco 4 · Passagem de guarda"
  weekLabel: string; // "14 a 19 de dezembro"
  theme: string;
  intro: string;
  topics: { title: string; detail: string }[];
  /** URL de embed (YouTube/Vimeo). Vazio = mostra o espaço reservado. */
  videoUrl?: string;
  coach: string;
}

export type RiskLevel = "vermelho" | "laranja" | "amarelo";

export interface AtRiskStudent {
  id: string;
  name: string;
  belt: Belt;
  degree: number;
  level: RiskLevel;
  reason: string;
  daysAway: number;
  lastClass?: IsoDate;
  suggestedAction: string;
  owner: string;
}
