// Tipos dos dados do app. Os dados de exemplo ficam em ./mock.ts.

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

export interface Student {
  firstName: string;
  fullName: string;
}

/** Aula da grade fixa (horário), usada em "Próximas aulas". */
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

/** Categorias do Método Raiz. */
export type PositionCategory =
  | "Base"
  | "Guarda"
  | "Passagem"
  | "Raspagem"
  | "Controle"
  | "Finalização"
  | "Defesa";

/** Posição/técnica da biblioteca do Método Raiz. */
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
  /** Link do YouTube (vídeo "não listado"). Vazio nas aulas de exemplo. */
  src?: string;
  positionId?: string;
}

/** Registro do que foi ensinado numa aula (diário de aulas). */
export interface Lesson {
  id: string;
  date: IsoDate;
  time: string;
  className: string; // "SEJJA Training"
  coach: string;
  theme: string;
  summary: string;
  positionIds: string[];
  /** Posições novas criadas pelo professor nesta aula (ainda fora da biblioteca). */
  customPositions?: Position[];
  videos: LessonVideo[];
  /** true = criada no aparelho (Fase 1), pode ser editada/excluída. */
  local?: boolean;
}

/** Anotação do aluno sobre uma aula. */
export interface StudentNote {
  lessonId: string;
  text: string;
  updatedAt: string; // ISO completo
}

/** Dúvida enviada ao professor a partir de uma aula. */
export interface Question {
  id: string;
  lessonId: string;
  studentName: string;
  text: string;
  createdAt: string; // ISO completo
}

export type Role = "aluno" | "professor";

/** Sessão do usuário no aparelho. */
export interface Session {
  email: string;
  name: string;
  role: Role;
}
