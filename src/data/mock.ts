// DADOS DE EXEMPLO — Fase 1 (protótipo).
// Tudo o que o app exibe vem deste arquivo (mais o que for criado no próprio aparelho).
// Troque os valores aqui e o app inteiro muda.
// Nomes de alunos são fictícios. Conteúdo do Método Raiz e do Código SEJJA é ilustrativo.

import type {
  Academy,
  ClassSession,
  IsoDate,
  Lesson,
  Position,
  PositionCategory,
  Principle,
  Question,
  Student,
} from "./types";

/** "Hoje" do protótipo. Próximas aulas partem desta data. */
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
};

/** Professores (usados no formulário de registro de aula). */
export const coaches = ["Bernardo", "Luiza", "Rogério", "Matheus"];

/** Turmas da grade (usadas no filtro e no formulário). */
export const classNames = [
  "SEJJA Training",
  "SEJJA No-Gi",
  "SEJJA Women",
  "SEJJA Flow",
  "SEJJA Rounds",
  "SEJJA Open",
];

export const upcomingClasses: ClassSession[] = [
  { date: "2026-12-14", time: "19:00", name: "SEJJA Training", coach: "Bernardo", durationMin: 60 },
  { date: "2026-12-15", time: "19:00", name: "SEJJA Women", coach: "Luiza", durationMin: 60 },
  { date: "2026-12-16", time: "07:30", name: "SEJJA No-Gi", coach: "Matheus", durationMin: 60 },
];

// ---------------------------------------------------------------------------
// Código SEJJA
// ---------------------------------------------------------------------------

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
    practice: "Escolha um detalhe da última aula e repita até sair sem pensar.",
  },
  {
    title: "Seja Humilde",
    text: "Todo mundo já foi faixa branca. Bater é parte do processo e não diz nada sobre quem você é.",
    practice: "Peça a um colega mais graduado para corrigir uma posição sua.",
  },
];

/** Índice do princípio em destaque nesta semana. */
export const currentPrincipleIndex = 2;

// ---------------------------------------------------------------------------
// Método Raiz — biblioteca de posições
// ---------------------------------------------------------------------------

export const categories: PositionCategory[] = [
  "Base",
  "Guarda",
  "Passagem",
  "Raspagem",
  "Controle",
  "Finalização",
  "Defesa",
];

export const positions: Position[] = [
  {
    id: "fuga-quadril",
    name: "Fuga de quadril",
    category: "Base",
    steps: [
      "Deitado de lado, apoie o pé de baixo no chão e o de cima com o calcanhar.",
      "Empurre o chão com o pé e leve o quadril para trás.",
      "Mãos à frente criando moldura, cotovelos junto ao corpo.",
    ],
    commonMistakes: ["Fugir só com os ombros, sem tirar o quadril.", "Deixar os cotovelos abertos."],
  },
  {
    id: "levantada-tecnica",
    name: "Levantada técnica",
    category: "Base",
    steps: [
      "Sentado, apoie uma mão atrás e o pé oposto no chão.",
      "A outra mão protege o rosto e mede a distância.",
      "Tire o quadril do chão e passe a perna de baixo para trás.",
    ],
    commonMistakes: ["Levantar para frente, em direção ao oponente."],
  },
  {
    id: "quebra-postura",
    name: "Quebra de postura na guarda fechada",
    category: "Guarda",
    steps: [
      "Segure a gola e a manga do mesmo lado.",
      "Puxe com os joelhos enquanto traz a gola para o peito.",
      "Mantenha os pés cruzados e o quadril ativo.",
    ],
    commonMistakes: ["Puxar só com os braços.", "Abrir a guarda antes de quebrar a postura."],
  },
  {
    id: "armlock-guarda",
    name: "Armlock da guarda fechada",
    category: "Finalização",
    steps: [
      "Controle a manga e prenda o braço no seu peito.",
      "Coloque o pé no quadril do oponente e gire o corpo em 90 graus.",
      "Passe a perna por cima do rosto, aperte os joelhos e eleve o quadril.",
    ],
    commonMistakes: ["Não girar o suficiente.", "Deixar o polegar do oponente apontando para baixo."],
  },
  {
    id: "triangulo",
    name: "Triângulo da guarda",
    category: "Finalização",
    steps: [
      "Empurre um braço para dentro e mantenha o outro fora.",
      "Passe a perna por cima do pescoço e trave atrás do joelho.",
      "Ajuste o ângulo, puxe a cabeça e eleve o quadril.",
    ],
    commonMistakes: ["Fechar o triângulo de frente, sem ângulo."],
  },
  {
    id: "raspagem-tesoura",
    name: "Raspagem de tesoura",
    category: "Raspagem",
    steps: [
      "Gola e manga cruzadas. Abra a guarda e coloque o joelho na linha da cintura.",
      "A perna de baixo fica estendida junto ao joelho do oponente.",
      "Puxe a gola, corte com a canela e varra a perna de baixo.",
      "Acompanhe o giro e chegue montado.",
    ],
    commonMistakes: ["Fazer força com a perna antes de desequilibrar com os braços."],
  },
  {
    id: "raspagem-pendulo",
    name: "Raspagem de pêndulo",
    category: "Raspagem",
    steps: [
      "Controle a manga e passe o braço por dentro da perna do oponente.",
      "Gire o corpo para fora, ficando perpendicular.",
      "Balance a perna livre como pêndulo e role para a montada.",
    ],
    commonMistakes: ["Soltar a manga durante o giro."],
  },
  {
    id: "abertura-pe",
    name: "Abertura da guarda em pé",
    category: "Passagem",
    steps: [
      "Base larga, uma mão nas lapelas, outra no quadril.",
      "Levante com as costas retas.",
      "Recue um pé e pressione o joelho do oponente para abrir.",
    ],
    commonMistakes: ["Inclinar o tronco para frente ao levantar."],
  },
  {
    id: "toreando",
    name: "Passagem toreando",
    category: "Passagem",
    steps: [
      "Pegue nas calças na altura dos joelhos, punhos virados para baixo.",
      "Empurre as pernas para baixo e para um lado.",
      "Dê o passo lateral a 45 graus com o quadril baixo.",
      "Finalize no joelho na barriga com controle da gola.",
    ],
    commonMistakes: ["Soltar a pegada antes de estabilizar.", "Ficar de frente para os pés do oponente."],
  },
  {
    id: "por-baixo",
    name: "Passagem por baixo da perna",
    category: "Passagem",
    steps: [
      "Passe o braço por baixo de uma perna e segure a gola do outro lado.",
      "Empilhe as pernas do oponente sobre o ombro.",
      "Ande para o lado do braço de baixo e chegue no cem quilos.",
    ],
    commonMistakes: ["Deixar a cabeça para fora, permitindo o triângulo."],
  },
  {
    id: "cem-quilos",
    name: "Cem quilos",
    category: "Controle",
    steps: [
      "Peito no peito, um braço por baixo da cabeça, outro no quadril.",
      "Quadril baixo e joelhos colados ao corpo do oponente.",
      "Ajuste o quadril conforme ele tenta fugir.",
    ],
    commonMistakes: ["Ficar com o quadril alto."],
  },
  {
    id: "montada",
    name: "Transição para montada",
    category: "Controle",
    steps: [
      "Do cem quilos, bloqueie o quadril com a mão.",
      "Passe o joelho por cima da barriga sem tirar o peso.",
      "Estabilize com os joelhos altos e as mãos na base.",
    ],
    commonMistakes: ["Tirar o peso do peito durante a transição."],
  },
  {
    id: "joelho-barriga",
    name: "Joelho na barriga",
    category: "Controle",
    steps: [
      "Joelho cruzando a linha da cintura, pé de trás aberto.",
      "Uma mão na gola, outra na calça ou na manga.",
      "Mantenha o peso no joelho e acompanhe o movimento.",
    ],
    commonMistakes: ["Sentar sobre o calcanhar."],
  },
  {
    id: "upa",
    name: "Saída da montada (upa)",
    category: "Defesa",
    steps: [
      "Prenda um braço e o pé do mesmo lado.",
      "Eleve o quadril com força para cima e por cima do ombro.",
      "Caia dentro da guarda do oponente com postura.",
    ],
    commonMistakes: ["Elevar o quadril reto, sem direção."],
  },
  {
    id: "defesa-costas",
    name: "Defesa de estrangulamento pelas costas",
    category: "Defesa",
    steps: [
      "Proteja o pescoço com as duas mãos, queixo para baixo.",
      "Puxe o braço que estrangula para baixo.",
      "Deslize as costas para o lado do braço de baixo e vire de frente.",
    ],
    commonMistakes: ["Tentar escapar antes de proteger o pescoço."],
  },
];

// ---------------------------------------------------------------------------
// Diário de aulas
// ---------------------------------------------------------------------------

export const lessons: Lesson[] = [
  {
    id: "l-2026-12-12",
    date: "2026-12-12",
    time: "10:00",
    className: "SEJJA Training",
    coach: "Bernardo",
    theme: "Passagem toreando",
    summary:
      "Passar a guarda é controlar as pernas antes de controlar o corpo. Trabalhamos a toreada com foco na pegada nas calças e no ângulo do passo, terminando no joelho na barriga.",
    positionIds: ["toreando", "joelho-barriga"],
    videos: [{ id: "v1", title: "Toreando: demonstração completa", positionId: "toreando" }],
  },
  {
    id: "l-2026-12-10",
    date: "2026-12-10",
    time: "19:00",
    className: "SEJJA Women",
    coach: "Luiza",
    theme: "Saídas por baixo",
    summary:
      "Aula de defesa: como sair da montada e do cem quilos sem gastar força. A prioridade é proteger, depois criar espaço, depois sair.",
    positionIds: ["upa", "fuga-quadril"],
    videos: [{ id: "v2", title: "Upa: detalhe do pé", positionId: "upa" }],
  },
  {
    id: "l-2026-12-09",
    date: "2026-12-09",
    time: "07:30",
    className: "SEJJA No-Gi",
    coach: "Matheus",
    theme: "Controle por cima sem kimono",
    summary:
      "Sem pegadas no tecido, o controle vem do peso e da posição do quadril. Cem quilos e transição para montada com pegadas de corpo.",
    positionIds: ["cem-quilos", "montada"],
    videos: [],
  },
  {
    id: "l-2026-12-07",
    date: "2026-12-07",
    time: "19:00",
    className: "SEJJA Training",
    coach: "Bernardo",
    theme: "Abertura e passagem por baixo",
    summary:
      "Da guarda fechada à passagem: abrir em pé com postura e passar por baixo da perna até o cem quilos.",
    positionIds: ["abertura-pe", "por-baixo", "cem-quilos"],
    videos: [{ id: "v3", title: "Abertura em pé", positionId: "abertura-pe" }],
  },
  {
    id: "l-2026-12-03",
    date: "2026-12-03",
    time: "20:00",
    className: "SEJJA No-Gi",
    coach: "Rogério",
    theme: "Defesa de costas",
    summary: "Ordem de prioridades quando o oponente pega as costas: pescoço, braço, quadril.",
    positionIds: ["defesa-costas"],
    videos: [],
  },
  {
    id: "l-2026-12-02",
    date: "2026-12-02",
    time: "19:00",
    className: "SEJJA Training",
    coach: "Bernardo",
    theme: "Raspagens da guarda fechada",
    summary:
      "Duas raspagens que começam da mesma pegada. Quando o oponente defende a tesoura, o pêndulo aparece.",
    positionIds: ["raspagem-tesoura", "raspagem-pendulo"],
    videos: [{ id: "v4", title: "Tesoura e pêndulo em sequência" }],
  },
  {
    id: "l-2026-11-28",
    date: "2026-11-28",
    time: "10:00",
    className: "SEJJA Training",
    coach: "Luiza",
    theme: "Ataques da guarda fechada",
    summary: "Quebrar a postura primeiro. Depois, armlock e triângulo como combinação.",
    positionIds: ["quebra-postura", "armlock-guarda", "triangulo"],
    videos: [],
  },
  {
    id: "l-2026-11-26",
    date: "2026-11-26",
    time: "12:30",
    className: "SEJJA Flow",
    coach: "Matheus",
    theme: "Movimentos de base",
    summary: "Aula leve de movimentação: fuga de quadril e levantada técnica em repetição contínua.",
    positionIds: ["fuga-quadril", "levantada-tecnica"],
    videos: [],
  },
];

// ---------------------------------------------------------------------------
// Dúvidas de exemplo (tela do professor)
// ---------------------------------------------------------------------------

export const sampleQuestions: Question[] = [
  {
    id: "q1",
    lessonId: "l-2026-12-12",
    studentName: "Helena Costa",
    text: "Na toreada, quando o oponente segura minha manga, eu solto a calça ou tiro a pegada primeiro?",
    createdAt: "2026-12-12T21:14:00Z",
  },
  {
    id: "q2",
    lessonId: "l-2026-12-02",
    studentName: "Marcelo Andrade",
    text: "No pêndulo, o braço passa por dentro da perna mais próxima ou da mais distante?",
    createdAt: "2026-12-03T10:02:00Z",
  },
];
