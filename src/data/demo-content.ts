// CONTEÚDO DE EXEMPLO — usado só no modo demonstração (sem Supabase configurado).
// Nunca vai para o banco. Nomes de alunos e e-mails são fictícios.
// Posições e textos são ilustrativos, não são o Método Raiz oficial. As aulas de exemplo
// seguem o programa de 16 semanas (src/data/program.ts): uma aula por semana do ciclo atual,
// e as 16 semanas do ciclo anterior e do atual já vêm com conteúdo gravado (resumo e
// posições), liberado semana a semana.

import type { ClarityLevel, IsoDate, Position, Role } from "./types";
import { addDays } from "@/lib/dates";
import { contentKey, cycleWeeks, programWeekOf } from "@/lib/program";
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

/** Versão do conteúdo de exemplo. Ao mudar, os aparelhos migram (src/lib/demo.ts). */
export const DEMO_VERSION = 5;

export interface DemoProgramWeek {
  summary: string;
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
  /** Conteúdo gravado de cada semana de cada ciclo, por "ciclo-semana" (ex.: "2-8"). */
  program: Record<string, DemoProgramWeek>;
  /** Posições bônus (liberadas em releaseAt, salvas para sempre). */
  bonuses: DemoBonus[];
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

type Cat = Position["category"];
const pos = (id: string, name: string, category: Cat, steps: string[], commonMistakes: string[]): Position => ({
  id,
  name,
  category,
  steps,
  commonMistakes,
});

/** Conteúdo de exemplo de cada semana do programa: resumo e 2 posições. */
const weekContent: Record<number, { summary: string; positions: Position[] }> = {
  1: {
    summary: "Postura, quebra de postura e controle do braço de dentro da guarda fechada. A guarda fechada como base de todo o jogo de baixo.",
    positions: [
      pos("p-armlock-gf", "Armlock da guarda fechada", "Finalização", ["Quebre a postura puxando a gola.", "Controle o braço e suba o quadril.", "Gire, feche os joelhos e eleve o quadril."], ["Joelhos abertos na finalização."]),
      pos("p-tesoura", "Raspagem tesoura", "Raspagem", ["Pegue gola e manga do mesmo lado.", "Canela atravessada na barriga.", "Corte a perna de base e puxe para cima."], ["Canela baixa demais, sem alavanca."]),
    ],
  },
  2: {
    summary: "Meia-guarda por baixo: enquadrar, recuperar o underhook e voltar para a guarda antes que o oponente estabilize o peso.",
    positions: [
      pos("p-underhook-mg", "Underhook da meia-guarda", "Guarda", ["Fique de lado, nunca de costas no chão.", "Passe o braço por baixo da axila.", "Leve a cabeça para fora e suba para o joelho."], ["Deitar de costas e aceitar o peso."]),
      pos("p-raspagem-mg", "Raspagem da meia-guarda", "Raspagem", ["Com o underhook, segure a perna de base.", "Gire para fora puxando o tornozelo.", "Suba por cima mantendo o controle."], ["Puxar sem tirar a base do oponente."]),
    ],
  },
  3: {
    summary: "Passagem I: abrir e passar a guarda fechada e a meia-guarda com postura, pressão e controle do quadril.",
    positions: [
      pos("p-abertura-gf", "Abertura da guarda fechada em pé", "Passagem", ["Postura reta, mãos no quadril.", "Levante um pé e depois o outro.", "Empurre o joelho para abrir as pernas."], ["Levantar com as costas curvadas."]),
      pos("p-passagem-mg", "Passagem da meia-guarda com crossface", "Passagem", ["Crossface e underhook do lado oposto.", "Peso no peito do oponente.", "Libere o joelho e deslize a perna."], ["Tentar passar sem achatar o oponente."]),
    ],
  },
  4: {
    summary: "Cem quilos: o destino de toda passagem. Estabilizar, distribuir o peso e manter o controle quando o oponente tenta repor.",
    positions: [
      pos("p-cem-quilos", "Cem quilos", "Controle", ["Peito colado no peito do oponente.", "Braço sob a cabeça e controle do quadril.", "Joelhos colados no corpo dele."], ["Deixar espaço entre o quadril e o oponente."]),
      pos("p-saida-cem", "Saída do cem quilos", "Defesa", ["Enquadre com antebraço no pescoço e no quadril.", "Faça a fuga de quadril.", "Reponha o joelho por dentro."], ["Empurrar com os braços estendidos."]),
    ],
  },
  5: {
    summary: "Guarda aberta: distância, pegadas e enquadramento com os pés. A guarda que exige jogo e leitura do oponente.",
    positions: [
      pos("p-pe-quadril", "Controle com pé no quadril", "Guarda", ["Pegada na manga e na gola.", "Pé no quadril controla a distância.", "O outro pé trabalha no bíceps."], ["Deixar os dois pés no chão."]),
      pos("p-raspagem-carrinho", "Raspagem de carrinho", "Raspagem", ["Pegue o tornozelo de base.", "Pé no quadril empurra para trás.", "Suba seguindo o movimento."], ["Soltar a pegada no tornozelo."]),
    ],
  },
  6: {
    summary: "De La Riva: o gancho por fora, a pegada no tornozelo e na manga. Como entrar na guarda e manter o oponente desequilibrado.",
    positions: [
      pos("p-dlr-entrada", "Entrada na De La Riva", "Guarda", ["Gancho por fora da perna da frente.", "Pegada no tornozelo do mesmo lado.", "Outra mão na manga ou na gola."], ["Gancho raso, sem controle da coxa."]),
      pos("p-dlr-raspagem", "Raspagem da De La Riva", "Raspagem", ["Puxe a manga e estenda o gancho.", "Desequilibre para trás.", "Suba por cima pela lateral."], ["Puxar sem estender o gancho."]),
    ],
  },
  7: {
    summary: "Passagem II: passar a guarda aberta e a De La Riva. Tirar o gancho, controlar as calças e chegar ao cem quilos.",
    positions: [
      pos("p-toreando", "Toreando", "Passagem", ["Segure as calças na altura dos joelhos.", "Empurre as pernas para um lado e dê o passo lateral.", "Cole o peito no quadril antes de soltar a pegada."], ["Passar sem controlar o quadril."]),
      pos("p-passagem-dlr", "Passagem da De La Riva", "Passagem", ["Tire o gancho girando o joelho para fora.", "Controle o joelho de cima.", "Passe para o lado oposto ao gancho."], ["Ficar parado com o gancho ativo."]),
    ],
  },
  8: {
    summary: "Montada: o degrau acima do cem quilos. Subir, estabilizar com os joelhos altos e atacar sem perder a posição.",
    positions: [
      pos("p-montada", "Estabilização na montada", "Controle", ["Joelhos altos, próximos às axilas.", "Peso no quadril do oponente.", "Mãos na base quando ele empurrar."], ["Montar baixo, sobre a barriga."]),
      pos("p-upa", "Saída da montada com upa", "Defesa", ["Prenda braço e pé do mesmo lado.", "Ponte forte para o lado preso.", "Gire e caia na guarda dele."], ["Fazer a ponte para cima, e não para o lado."]),
    ],
  },
  9: {
    summary: "Guarda de gancho: a guarda sentada que muda o eixo do jogo de baixo. Postura, ganchos e o tempo do desequilíbrio.",
    positions: [
      pos("p-borboleta", "Guarda de gancho sentada", "Guarda", ["Sente com a coluna reta.", "Ganchos por dentro das coxas.", "Underhook de um lado."], ["Sentar com as costas para trás."]),
      pos("p-raspagem-gancho", "Raspagem de gancho", "Raspagem", ["Underhook e controle da manga.", "Caia para o lado do braço controlado.", "Eleve o gancho e suba por cima."], ["Elevar o gancho antes de cair."]),
    ],
  },
  10: {
    summary: "Laçada: controle de manga e perna enrolando a perna no braço do oponente. Parente direta da guarda aberta.",
    positions: [
      pos("p-lacada", "Entrada na laçada", "Guarda", ["Pegada firme na manga.", "Passe a perna por fora do braço.", "Pé no quadril do outro lado."], ["Laçar sem controle da manga."]),
      pos("p-lacada-raspagem", "Raspagem da laçada", "Raspagem", ["Puxe a manga para cima.", "Empurre o quadril com o pé.", "Role e suba por cima."], ["Soltar a manga na hora de subir."]),
    ],
  },
  11: {
    summary: "Passagem III: passar a guarda de gancho e a laçada. Neutralizar o gancho, soltar a laçada e pressionar.",
    positions: [
      pos("p-passagem-gancho", "Passagem contra a guarda de gancho", "Passagem", ["Controle a cabeça e o underhook.", "Achate o oponente para trás.", "Passe por cima da perna."], ["Ficar de joelhos, ao alcance dos ganchos."]),
      pos("p-soltar-lacada", "Saída da laçada e passagem", "Passagem", ["Gire o cotovelo para dentro.", "Empurre o joelho do oponente.", "Passe pelo lado livre."], ["Puxar o braço para trás, reforçando a laçada."]),
    ],
  },
  12: {
    summary: "Pegada nas costas: o que a passagem entrega quando o de baixo vira. Ganchos, cinto de segurança e controle.",
    positions: [
      pos("p-cinto", "Cinto de segurança", "Controle", ["Um braço por cima do ombro, outro por baixo.", "Mãos unidas no peito.", "Peito colado nas costas."], ["Cruzar os pés na frente."]),
      pos("p-mata-leao", "Mata-leão", "Finalização", ["Braço por baixo do queixo.", "Mão no bíceps oposto.", "Outra mão atrás da cabeça e aperte."], ["Apertar a mandíbula, não o pescoço."]),
    ],
  },
  13: {
    summary: "Aranha: a última guarda de pegada dupla. Pés nos bíceps, mangas presas e o controle da distância.",
    positions: [
      pos("p-aranha", "Controle na aranha", "Guarda", ["Pegada nas duas mangas.", "Pés nos bíceps.", "Uma perna estendida, outra flexionada."], ["Pernas sem tensão nos bíceps."]),
      pos("p-aranha-raspagem", "Raspagem da aranha", "Raspagem", ["Puxe uma manga e estenda a perna.", "Ponha o pé de trás no quadril.", "Gire e suba por cima."], ["Soltar a pegada antes de desequilibrar."]),
    ],
  },
  14: {
    summary: "Guarda X: nasce da De La Riva e do gancho. Ficar por baixo do quadril e tirar a base do oponente.",
    positions: [
      pos("p-guarda-x", "Entrada na guarda X", "Guarda", ["Do gancho, entre por baixo do quadril.", "Um pé atrás do joelho, outro no quadril.", "Controle o tornozelo."], ["Ficar longe do quadril do oponente."]),
      pos("p-x-raspagem", "Raspagem da guarda X", "Raspagem", ["Estenda as pernas em X.", "Puxe o tornozelo.", "Levante pela técnica de levantamento."], ["Subir antes de tirar a base."]),
    ],
  },
  15: {
    summary: "Passagem IV: passar a aranha e a guarda X e integrar as quatro passagens do ciclo.",
    positions: [
      pos("p-passagem-aranha", "Passagem da aranha", "Passagem", ["Solte as mangas girando o punho.", "Empurre os joelhos para baixo.", "Passe pelo lado."], ["Puxar os braços para trás."]),
      pos("p-passagem-x", "Passagem da guarda X", "Passagem", ["Baixe o quadril e ganhe base.", "Afaste o pé do quadril.", "Passe pelo lado livre."], ["Ficar em pé reto, sem base."]),
    ],
  },
  16: {
    summary: "Joelho na barriga: o eixo de mobilidade entre cem quilos, montada e costas. Fecha o mapa do topo.",
    positions: [
      pos("p-joelho-barriga", "Joelho na barriga", "Controle", ["Joelho no abdômen, outra perna estendida.", "Pegada na gola e na calça.", "Peso sobre o joelho."], ["Joelho no peito, perdendo o equilíbrio."]),
      pos("p-transicao-montada", "Transição do joelho na barriga para a montada", "Controle", ["Quando ele empurrar o joelho, passe a perna.", "Deslize para a montada.", "Estabilize com joelhos altos."], ["Saltar sem manter o peso no oponente."]),
    ],
  },
};

/** Todas as posições de exemplo do ciclo. */
/** Posições de exemplo dos bônus (fora do programa). */
const bonusPositions: Position[] = [
  pos("p-bonus-ezequiel", "Ezequiel da montada", "Finalização", ["Da montada, passe o braço por trás da nuca.", "Segure a própria manga com a outra mão.", "Feche o antebraço na garganta e cole o peito."], ["Abrir os cotovelos e perder a pressão."]),
  pos("p-bonus-berimbolo", "Berimbolo", "Raspagem", ["Da De La Riva, segure a faixa ou a calça.", "Role por baixo pelo ombro, sem soltar o gancho.", "Saia nas costas com o quadril colado."], ["Soltar o gancho no meio do giro."]),
];

const positions: Position[] = [...Object.values(weekContent).flatMap((w) => w.positions), ...bonusPositions];

const coachesCycle = ["Bernardo", "Luiza", "Rogério", "Matheus"];

/** Dias da semana com aula (até hoje), com os horários de Jiu-Jítsu Adultos. */
/** Turmas Jiu-Jítsu Adultos da semana que já começaram até agora. */
function adultSlots(start: IsoDate, today: IsoDate, now: string) {
  const out: { date: IsoDate; time: string; className: string }[] = [];
  for (let i = 0; i < 6; i++) {
    const date = addDays(start, i);
    if (date > today) break;
    for (const s of slotsOn(date))
      if (s.name === "Jiu-Jítsu Adultos" && (date < today || s.time <= now)) out.push({ date, time: s.time, className: s.name });
  }
  return out;
}

export function demoSeed(today: IsoDate, now = "23:59"): DemoDb {
  const current = programWeekOf(today);
  const weeks = cycleWeeks(current.cycle).filter((w) => w.start <= today);
  const at = (n: number, time = "21:30") => `${addDays(today, -n)}T${time}:00-03:00`;

  // Uma aula por semana do ciclo atual, com o tema do programa, em 2 turmas da semana.
  // Uma semana que ainda não teve aula só entra se for a única (início do ciclo).
  const withSlots = weeks.filter((w) => adultSlots(w.start, today, now).length > 0);
  const lessons: DemoLesson[] = (withSlots.length ? withSlots : weeks).map((w, i) => {
    const slots = adultSlots(w.start, today, now);
    const pick = slots.length > 2 ? [slots[0], slots[slots.length - 1]] : slots;
    const content = weekContent[w.n];
    return {
      id: `l-w${w.n}`,
      theme: w.week.theme,
      summary: content.summary,
      coach: coachesCycle[i % coachesCycle.length],
      createdBy: null,
      sessions: (pick.length ? pick : [{ date: w.start, time: "06:00", className: "Jiu-Jítsu Adultos" }]).map((s, j) => ({
        id: `s-w${w.n}-${j}`,
        ...s,
      })),
      positionIds: content.positions.map((p) => p.id),
      videos: [],
    };
  });

  const cur = lessons[lessons.length - 1];
  const prev = lessons[lessons.length - 2] ?? cur;
  const curPos = cur.positionIds;
  const prevPos = prev.positionIds;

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

  // Conteúdo gravado das 16 semanas do ciclo anterior e do atual (sem vídeos: não
  // inventamos links). Os próximos ciclos ficam para o professor gravar.
  const program: Record<string, DemoProgramWeek> = Object.fromEntries(
    [current.cycle - 1, current.cycle].flatMap((cycle) =>
      Object.entries(weekContent).map(([n, c]) => [
        contentKey(cycle, Number(n)),
        { summary: c.summary, positionIds: c.positions.map((p) => p.id), videos: [] },
      ]),
    ),
  );

  return {
    version: DEMO_VERSION,
    program,
    // Bônus de exemplo: um recente (aparece como "Novo") e um antigo. Sem vídeos.
    bonuses: [
      {
        id: "b-ezequiel",
        title: "Ezequiel da montada",
        summary: "Uma finalização que funciona com o oponente defendendo o pescoço. Pouca força e muito ajuste de posição.",
        releaseAt: `${addDays(today, -3)}T18:00:00-03:00`,
        positionIds: ["p-bonus-ezequiel"],
        videos: [],
      },
      {
        id: "b-berimbolo",
        title: "Berimbolo",
        summary: "Saída da De La Riva para as costas. Para quem já domina a raspagem básica e quer um caminho a mais.",
        releaseAt: `${addDays(today, -40)}T18:00:00-03:00`,
        positionIds: ["p-bonus-berimbolo"],
        videos: [],
      },
    ],
    positions,
    lessons,
    notes: {},
    favorites: {},
    questions: [
      {
        id: "q1",
        lessonId: cur.id,
        userId: "rafael@exemplo.com",
        studentName: "Rafael Monteiro",
        text: "Quando o oponente prende minha manga, ainda dá para seguir com a passagem?",
        createdAt: at(0, "21:10"),
        answer: "Dá, mas solte a manga primeiro com um giro de punho. Sem as duas mãos livres a passagem perde o controle do quadril.",
        answeredAt: at(0, "22:00"),
        isPublic: true,
      },
      {
        id: "q2",
        lessonId: prev.id,
        userId: "camila@exemplo.com",
        studentName: "Camila Duarte",
        text: "Na raspagem, puxo a manga antes ou junto com o gancho?",
        createdAt: at(7, "20:40"),
        answer: null,
        answeredAt: null,
        isPublic: false,
      },
    ],
    feedback: [
      fb("rafael@exemplo.com", cur.id, "bem"),
      fb("pedro@exemplo.com", cur.id, "bem"),
      fb("marina@exemplo.com", cur.id, "parte", [curPos[0]], "Me perdi na hora de soltar a pegada."),
      fb("camila@exemplo.com", prev.id, "nao", [prevPos[1]], "Não entendi o tempo da raspagem."),
      fb("pedro@exemplo.com", prev.id, "bem"),
      fb("rafael@exemplo.com", prev.id, "bem"),
      fb("marina@exemplo.com", prev.id, "parte"),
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
