// DADOS DE EXEMPLO — Fase 1 (protótipo).
// Tudo o que o app exibe vem deste arquivo. Troque os valores aqui e o app inteiro muda.
// Nomes de alunos são fictícios. Conteúdo do Método Raiz e do Código SEJJA é ilustrativo.

import type {
  Academy,
  AtRiskStudent,
  ClassSession,
  DegreeProgress,
  IsoDate,
  Principle,
  Student,
  WeeklyLesson,
} from "./types";

/** "Hoje" do protótipo. Calendário, sequência e próximas aulas partem desta data. */
export const today: IsoDate = "2026-12-14";

export const academy: Academy = {
  name: "SEJJA",
  tagline: "Jiu-jítsu no centro e além",
  address: "Rua Frei Leandro, 21 · Lagoa · Rio de Janeiro",
  instagram: "@sejja.rio",
  nextFitUrl: "https://nextfit.com.br",
};

export const student: Student = {
  firstName: "Rafael",
  fullName: "Rafael Monteiro",
  belt: "azul",
  degree: 2,
  memberSince: "2026-06-08",
};

// ---------------------------------------------------------------------------
// Início
// ---------------------------------------------------------------------------

export const upcomingClasses: ClassSession[] = [
  { date: "2026-12-14", time: "19:00", name: "SEJJA Training", coach: "Bernardo", durationMin: 60 },
  { date: "2026-12-16", time: "07:30", name: "SEJJA No-Gi", coach: "Matheus", durationMin: 60 },
  { date: "2026-12-17", time: "20:00", name: "SEJJA No-Gi", coach: "Rogério", durationMin: 60 },
];

/** Princípios do Código SEJJA. Um por semana, em rodízio. */
export const codePrinciples: Principle[] = [
  {
    title: "Seja Presente",
    text: "O treino começa quando você pisa no tatame, não quando o professor chama. Deixe o telefone, o escritório e a pressa do lado de fora.",
    practice: "Nesta semana, chegue cinco minutos antes e use esse tempo para aquecer em silêncio.",
  },
  {
    title: "Seja Constante",
    text: "Duas aulas por semana, todas as semanas, valem mais do que cinco aulas numa semana e nenhuma na seguinte. A técnica se consolida na repetição.",
    practice: "Marque na agenda os dois horários da semana como se fossem reuniões.",
  },
  {
    title: "Seja Preciso",
    text: "Menos força, mais detalhe. Um ajuste de pegada resolve o que dez quilos de esforço não resolvem.",
    practice: "Escolha um detalhe da aula da semana e repita até sair sem pensar.",
  },
  {
    title: "Seja Humilde",
    text: "Todo mundo já foi faixa branca. Bater é parte do processo e não diz nada sobre quem você é.",
    practice: "Peça a um colega mais graduado para corrigir uma posição sua.",
  },
  {
    title: "Seja Leal",
    text: "Cuide de quem treina com você. O parceiro de treino é quem permite a sua evolução.",
    practice: "Em todo rola, ajuste a intensidade ao parceiro, não ao seu ego.",
  },
];

/** Índice do princípio em destaque nesta semana. */
export const currentPrincipleIndex = 1;

// ---------------------------------------------------------------------------
// Meu Grau
// ---------------------------------------------------------------------------

export const degreeProgress: DegreeProgress = {
  nextDegree: 3,
  classesAttended: 27,
  classesRequired: 40,
  curriculum: [
    {
      id: "base",
      title: "Base e postura",
      items: [
        { id: "base-1", title: "Postura na guarda fechada do oponente", done: true },
        { id: "base-2", title: "Fuga de quadril para os dois lados", done: true },
        { id: "base-3", title: "Levantada técnica com controle de distância", done: true },
      ],
    },
    {
      id: "guarda",
      title: "Guarda fechada",
      items: [
        { id: "guarda-1", title: "Quebra de postura e controle de manga", done: true },
        { id: "guarda-2", title: "Raspagem de tesoura", done: true },
        { id: "guarda-3", title: "Raspagem de pêndulo", done: false },
        { id: "guarda-4", title: "Armlock da guarda", done: true },
      ],
    },
    {
      id: "passagem",
      title: "Passagem de guarda",
      items: [
        { id: "passagem-1", title: "Abertura da guarda em pé", done: true },
        { id: "passagem-2", title: "Passagem toreando", done: false },
        { id: "passagem-3", title: "Passagem por baixo da perna", done: false },
      ],
    },
    {
      id: "controle",
      title: "Controle e imobilização",
      items: [
        { id: "controle-1", title: "Cem quilos com ajuste de quadril", done: true },
        { id: "controle-2", title: "Transição para montada", done: true },
        { id: "controle-3", title: "Joelho na barriga", done: false },
      ],
    },
    {
      id: "defesas",
      title: "Defesas e saídas",
      items: [
        { id: "defesas-1", title: "Saída da montada (upa)", done: true },
        { id: "defesas-2", title: "Saída do cem quilos para a guarda", done: false },
        { id: "defesas-3", title: "Defesa de estrangulamento pelas costas", done: false },
      ],
    },
  ],
};

// ---------------------------------------------------------------------------
// Aula da Semana
// ---------------------------------------------------------------------------

export const weeklyLesson: WeeklyLesson = {
  block: "Bloco 4 · Passagem de guarda",
  weekLabel: "14 a 19 de dezembro",
  theme: "Passagem toreando",
  intro:
    "Passar a guarda é controlar as pernas antes de controlar o corpo. Nesta semana trabalhamos a toreada: distância, pegada nas calças e o tempo certo de mudar de lado.",
  topics: [
    {
      title: "Pegada nas calças",
      detail: "Segure na altura dos joelhos, com os punhos virados para baixo. Braços estendidos mantêm a distância.",
    },
    {
      title: "Empurre e desvie",
      detail: "Empurre as pernas para baixo e para um lado. O objetivo é tirar os joelhos do caminho, não pular por cima.",
    },
    {
      title: "Ângulo de 45 graus",
      detail: "Dê o passo lateral com o quadril baixo e o peito à frente. Evite ficar de frente para os pés do oponente.",
    },
    {
      title: "Chegue no joelho na barriga",
      detail: "Finalize a passagem com o joelho cruzando a linha da cintura e o controle da gola.",
    },
    {
      title: "Erro comum",
      detail: "Soltar a pegada antes de estabilizar. Mantenha o controle até o quadril do oponente parar.",
    },
  ],
  videoUrl: "",
  coach: "Bernardo",
};

// ---------------------------------------------------------------------------
// Treinos
// ---------------------------------------------------------------------------

/** Meta da casa: treinos por semana. */
export const weeklyGoal = 2;

/** Dias com presença registrada (origem real: Next Fit, somente leitura). */
export const attendance: IsoDate[] = [
  "2026-09-14", "2026-09-17", "2026-09-22", "2026-09-24", "2026-09-28",
  "2026-09-30", "2026-10-02", "2026-10-06", "2026-10-08", "2026-10-12",
  "2026-10-15", "2026-10-21", "2026-10-26", "2026-10-29", "2026-11-03",
  "2026-11-05", "2026-11-07", "2026-11-09", "2026-11-11", "2026-11-17",
  "2026-11-19", "2026-11-23", "2026-11-26", "2026-12-02", "2026-12-04",
  "2026-12-07", "2026-12-14",
];

// ---------------------------------------------------------------------------
// Professor
// ---------------------------------------------------------------------------

export const riskCriteria: Record<"vermelho" | "laranja" | "amarelo", string> = {
  vermelho: "21 dias ou mais sem treinar",
  laranja: "14 a 20 dias sem treinar",
  amarelo: "Frequência caiu 50% ou mais",
};

export const atRiskStudents: AtRiskStudent[] = [
  {
    id: "a1",
    name: "Helena Costa",
    belt: "branca",
    degree: 2,
    level: "vermelho",
    reason: "Relatou dor no ombro e não voltou desde então.",
    daysAway: 34,
    lastClass: "2026-11-10",
    suggestedAction: "Ligar. Perguntar sobre a lesão e oferecer aula particular de retorno.",
    owner: "Luiza",
  },
  {
    id: "a2",
    name: "Marcelo Andrade",
    belt: "azul",
    degree: 1,
    level: "vermelho",
    reason: "Mudou de rotina no trabalho. Treinava sempre às 07:30.",
    daysAway: 26,
    lastClass: "2026-11-18",
    suggestedAction: "Ligar. Apresentar os horários de 12:30 e 20:00.",
    owner: "Bernardo",
  },
  {
    id: "a3",
    name: "Paulo Henrique Lins",
    belt: "branca",
    degree: 0,
    level: "vermelho",
    reason: "Nenhuma presença em 23 dias de casa.",
    daysAway: 23,
    suggestedAction: "Ligar. Marcar a primeira aula com acompanhamento do professor.",
    owner: "Bernardo",
  },
  {
    id: "a4",
    name: "Juliana Prado",
    belt: "branca",
    degree: 3,
    level: "laranja",
    reason: "Viagens de trabalho seguidas no último mês.",
    daysAway: 17,
    lastClass: "2026-11-27",
    suggestedAction: "Mensagem no WhatsApp com a grade da semana.",
    owner: "Luiza",
  },
  {
    id: "a5",
    name: "Eduardo Tavares",
    belt: "roxa",
    degree: 0,
    level: "laranja",
    reason: "Faltou às duas últimas aulas de sábado, que eram fixas.",
    daysAway: 15,
    lastClass: "2026-11-29",
    suggestedAction: "Mensagem no WhatsApp. Perguntar como está.",
    owner: "Rogério",
  },
  {
    id: "a6",
    name: "Camila Ferraz",
    belt: "azul",
    degree: 0,
    level: "amarelo",
    reason: "Caiu de 3x para 1x por semana desde a graduação.",
    daysAway: 6,
    lastClass: "2026-12-08",
    suggestedAction: "Conversa no tatame após a próxima aula.",
    owner: "Luiza",
  },
  {
    id: "a7",
    name: "Gustavo Ribas",
    belt: "branca",
    degree: 1,
    level: "amarelo",
    reason: "Frequência caiu de 2x para 1x por semana nas últimas 4 semanas.",
    daysAway: 9,
    lastClass: "2026-12-05",
    suggestedAction: "Mensagem no WhatsApp com o tema da aula da semana.",
    owner: "Matheus",
  },
];
