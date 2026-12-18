// CONTEÚDO DE EXEMPLO — usado só no modo demonstração (sem Supabase configurado).
// Nunca vai para o banco. Nomes de alunos e e-mails são fictícios.
// Posições e textos são ilustrativos, não são o Método Raiz oficial.

import type { ClarityLevel, IsoDate, Position, Role } from "./types";
import { addDays } from "@/lib/dates";
import { slotsOn } from "@/lib/schedule";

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

export interface DemoDb {
  positions: Position[];
  lessons: DemoLesson[];
  notes: Record<string, Record<string, { text: string; updatedAt: string }>>;
  favorites: Record<string, string[]>;
  questions: {
    id: string;
    lessonId: string;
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

const positions: Position[] = [
  {
    id: "p-toreando",
    name: "Toreando",
    category: "Passagem",
    steps: [
      "Segure as calças na altura dos joelhos, braços estendidos.",
      "Empurre as pernas para um lado e dê o passo lateral para o outro.",
      "Cole o peito no quadril do oponente antes de soltar a pegada.",
    ],
    commonMistakes: ["Passar sem controlar o quadril.", "Ficar com o peso para trás."],
  },
  {
    id: "p-cem-quilos",
    name: "Cem quilos",
    category: "Controle",
    steps: ["Peito no peito, cotovelo próximo ao quadril do oponente.", "Joelho no quadril e base larga."],
    commonMistakes: ["Deixar espaço entre os quadris."],
  },
  {
    id: "p-fuga-quadril",
    name: "Fuga de quadril",
    category: "Base",
    steps: [
      "Deitado de lado, apoie o pé de baixo no chão.",
      "Empurre o chão e leve o quadril para trás.",
      "Mãos à frente criando moldura, cotovelos junto ao corpo.",
    ],
    commonMistakes: ["Fugir só com os ombros, sem tirar o quadril."],
  },
  {
    id: "p-reposicao",
    name: "Reposição de guarda",
    category: "Defesa",
    steps: ["Crie espaço com a fuga de quadril.", "Gire sobre o ombro e traga o joelho para dentro."],
    commonMistakes: ["Girar sem ter criado espaço antes."],
  },
  {
    id: "p-borboleta",
    name: "Guarda borboleta",
    category: "Guarda",
    steps: ["Sentado, ganchos por dentro das coxas.", "Pegada na faixa ou na manga, cabeça alinhada."],
    commonMistakes: ["Deitar as costas no chão."],
  },
  {
    id: "p-raspagem-gancho",
    name: "Raspagem de gancho",
    category: "Raspagem",
    steps: [
      "Puxe o oponente para cima de você e caia de lado.",
      "Eleve o gancho no momento em que o peso dele vem para a frente.",
      "Acompanhe o giro e termine por cima.",
    ],
    commonMistakes: ["Levantar o gancho antes de puxar o peso."],
  },
  {
    id: "p-defesa-mata-leao",
    name: "Defesa do mata-leão",
    category: "Defesa",
    steps: ["Duas mãos no braço que estrangula.", "Queixo para baixo e ombros no chão do lado do braço."],
    commonMistakes: ["Puxar o braço só com uma mão."],
  },
  {
    id: "p-guarda-fechada",
    name: "Guarda fechada",
    category: "Guarda",
    steps: ["Pernas cruzadas nas costas do oponente.", "Quebre a postura puxando a gola e com os joelhos."],
    commonMistakes: ["Ficar parado com a guarda fechada sem quebrar a postura."],
  },
  {
    id: "p-armlock",
    name: "Armlock da guarda",
    category: "Finalização",
    steps: [
      "Controle o braço do oponente junto ao seu peito.",
      "Pé no quadril, gire e passe a perna por cima da cabeça.",
      "Joelhos fechados, eleve o quadril.",
    ],
    commonMistakes: ["Soltar o controle do braço durante o giro."],
  },
  {
    id: "p-upa",
    name: "Upa",
    category: "Defesa",
    steps: ["Prenda o braço e o pé do mesmo lado.", "Ponte forte para o lado preso e gire."],
    commonMistakes: ["Fazer a ponte para cima, e não para o lado."],
  },
];

/** Horário da grade no dia, preferindo a turma pedida. */
function slot(date: IsoDate, preferred: string) {
  const slots = slotsOn(date);
  const s = slots.find((x) => x.name === preferred) ?? slots[slots.length - 1];
  return s ? { time: s.time, className: s.name } : { time: "19:00", className: preferred };
}

/** Último dia com aula na grade até a data (sem domingo). */
function lastClassDay(date: IsoDate): IsoDate {
  let d = date;
  while (slotsOn(d).length === 0) d = addDays(d, -1);
  return d;
}

export function demoSeed(today: IsoDate): DemoDb {
  const day = (n: number) => lastClassDay(addDays(today, -n));
  const session = (id: string, n: number, turma: string) => ({ id, date: day(n), ...slot(day(n), turma) });
  const at = (n: number, time = "21:30") => `${day(n)}T${time}:00-03:00`;

  const lessons: DemoLesson[] = [
    {
      id: "l-toreando",
      theme: "Passagem toreando",
      summary:
        "Passagem em pé contra guarda aberta. O foco foi controlar as calças, tirar as pernas do caminho e chegar ao cem quilos com o peito colado antes de soltar a pegada.",
      coach: "Rogério",
      createdBy: null,
      sessions: [session("s1", 0, "Jiu-Jítsu Adultos"), session("s2", 2, "Jiu-Jítsu Adultos")],
      positionIds: ["p-toreando", "p-cem-quilos"],
      videos: [],
    },
    {
      id: "l-fuga",
      theme: "Fuga de quadril e reposição de guarda",
      summary: "Base de todo o jogo por baixo: criar espaço com o quadril e recuperar a guarda antes que o oponente estabilize a passagem.",
      coach: "Luiza",
      createdBy: null,
      sessions: [session("s3", 4, "Feminino")],
      positionIds: ["p-fuga-quadril", "p-reposicao"],
      videos: [],
    },
    {
      id: "l-borboleta",
      theme: "Raspagem de gancho da borboleta",
      summary: "Guarda borboleta sentada e a raspagem de gancho. O tempo certo é quando o peso do oponente vem para a frente.",
      coach: "Bernardo",
      createdBy: null,
      sessions: [session("s4", 7, "Jiu-Jítsu Adultos"), session("s5", 9, "Jiu-Jítsu No Gi")],
      positionIds: ["p-borboleta", "p-raspagem-gancho"],
      videos: [],
    },
    {
      id: "l-mata-leao",
      theme: "Defesa do mata-leão",
      summary: "Prioridades com o oponente nas costas: proteger o pescoço com as duas mãos, levar os ombros ao chão e sair para o lado do braço que estrangula.",
      coach: "Matheus",
      createdBy: null,
      sessions: [session("s6", 11, "Jiu-Jítsu No Gi")],
      positionIds: ["p-defesa-mata-leao"],
      videos: [],
    },
    {
      id: "l-armlock",
      theme: "Armlock da guarda fechada",
      summary: "Quebrar a postura, controlar o braço e girar o quadril. Detalhe principal: joelhos fechados na finalização.",
      coach: "Rogério",
      createdBy: null,
      sessions: [session("s7", 14, "Jiu-Jítsu Adultos")],
      positionIds: ["p-guarda-fechada", "p-armlock"],
      videos: [],
    },
    {
      id: "l-upa",
      theme: "Saída da montada com upa",
      summary: "Saída mais importante da montada. Prender braço e pé do mesmo lado antes da ponte.",
      coach: "Luiza",
      createdBy: null,
      sessions: [session("s8", 16, "Feminino")],
      positionIds: ["p-upa"],
      videos: [],
    },
  ];

  const month = `${today.slice(0, 7)}-01`;
  const prevMonth = `${addDays(month, -1).slice(0, 7)}-01`;

  const fb = (userId: string, lessonId: string, level: ClarityLevel, positionIds: string[] = [], comment: string | null = null) => ({
    userId,
    lessonId,
    level,
    positionIds,
    comment,
    createdAt: at(1),
  });

  return {
    positions,
    lessons,
    notes: {},
    favorites: {},
    questions: [
      {
        id: "q1",
        lessonId: "l-toreando",
        userId: "rafael@exemplo.com",
        studentName: "Rafael Monteiro",
        text: "Quando o oponente prende minha manga, ainda dá para seguir com o toreando?",
        createdAt: at(0, "21:10"),
        answer: "Dá, mas solte a manga primeiro com um giro de punho. Sem as duas mãos nas calças a passagem perde o controle do quadril.",
        answeredAt: at(0, "22:00"),
        isPublic: true,
      },
      {
        id: "q2",
        lessonId: "l-borboleta",
        userId: "camila@exemplo.com",
        studentName: "Camila Duarte",
        text: "Na raspagem, o gancho sobe junto com a queda ou depois?",
        createdAt: at(7, "20:40"),
        answer: null,
        answeredAt: null,
        isPublic: false,
      },
    ],
    feedback: [
      fb("rafael@exemplo.com", "l-toreando", "bem"),
      fb("pedro@exemplo.com", "l-toreando", "bem"),
      fb("marina@exemplo.com", "l-toreando", "parte", ["p-toreando"], "Me perdi na hora de soltar a pegada."),
      fb("camila@exemplo.com", "l-borboleta", "nao", ["p-raspagem-gancho"], "Não entendi o tempo do gancho."),
      fb("pedro@exemplo.com", "l-borboleta", "bem"),
      fb("rafael@exemplo.com", "l-fuga", "bem"),
      fb("marina@exemplo.com", "l-fuga", "bem"),
    ],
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
      { email: "luiza@exemplo.com", name: "Luiza", role: "admin", joinedAt: at(20), lastSeenAt: at(0) },
      { email: "bernardo@exemplo.com", name: "Bernardo", role: "admin", joinedAt: at(20), lastSeenAt: at(1) },
      { email: "rogerio@exemplo.com", name: "Rogério", role: "professor", joinedAt: at(19), lastSeenAt: at(0) },
      { email: "matheus@exemplo.com", name: "Matheus", role: "professor", joinedAt: at(18), lastSeenAt: at(3) },
      { email: "rafael@exemplo.com", name: "Rafael Monteiro", role: "aluno", joinedAt: at(15), lastSeenAt: at(0) },
      { email: "camila@exemplo.com", name: "Camila Duarte", role: "aluno", joinedAt: at(12), lastSeenAt: at(2) },
      { email: "pedro@exemplo.com", name: "Pedro Alves", role: "aluno", joinedAt: at(10), lastSeenAt: at(1) },
      { email: "marina@exemplo.com", name: "Marina Costa", role: "aluno", joinedAt: at(9), lastSeenAt: at(1) },
      { email: "tiago@exemplo.com", name: "Tiago Rocha", role: "aluno", joinedAt: null, lastSeenAt: null },
    ],
  };
}
