// CONFIGURAÇÃO DA CASA.
// Dados fixos da SEJJA que o app exibe: academia, turmas, professores, grade e Código SEJJA.
// O conteúdo das aulas não fica aqui: vem do banco e é registrado pelos professores no app.

import type { Academy, PositionCategory, Principle, ScheduleSlot } from "./types";

export const academy: Academy = {
  name: "SEJJA",
  tagline: "Jiu-jítsu no centro e além",
  address: "Rua Frei Leandro, 21 · Lagoa · Rio de Janeiro",
  instagram: "@sejja.rio",
  nextFitUrl: "https://nextfit.com.br",
};

/** Professores (formulário de registro de aula e grade). */
export const coaches = ["Bernardo Ribeiro", "Luiza Duarte", "Matheus Nascimento", "Ana Tanganelli", "Fernando Portella"];

const [BERNARDO, LUIZA, MATHEUS, ANA, FERNANDO] = coaches;

/** Turmas de jiu-jítsu adulto que entram no diário. */
export const classNames = ["Jiu-Jítsu Adultos", "Jiu-Jítsu No Gi", "Feminino", "Open Mat"];

const slot = (weekday: number, time: string, end: string, name: string, ...teachers: string[]): ScheduleSlot => ({
  weekday,
  time,
  end,
  name,
  coaches: teachers,
});

/**
 * Grade semanal de jiu-jítsu adulto (fonte: grade oficial SEJJA, dez/2026), com o professor de
 * cada turma. Kids e Yoga ficam fora do app. O Open Mat das 20:30 (segunda, terça e quinta)
 * foi unido à aula anterior, que vai até 21:00. Para mudar a grade, edite esta lista.
 */
export const schedule: ScheduleSlot[] = [
  // Segunda
  slot(1, "06:00", "07:00", "Jiu-Jítsu Adultos", MATHEUS),
  slot(1, "12:10", "13:10", "Jiu-Jítsu Adultos", ANA),
  slot(1, "19:30", "21:00", "Jiu-Jítsu No Gi", BERNARDO),
  // Terça e quinta
  ...[2, 4].flatMap((d) => [
    slot(d, "07:10", "08:10", "Jiu-Jítsu Adultos", LUIZA),
    slot(d, "12:10", "13:10", "Jiu-Jítsu Adultos", FERNANDO),
    slot(d, "18:10", "19:10", "Jiu-Jítsu No Gi", FERNANDO),
    slot(d, "19:30", "21:00", "Jiu-Jítsu Adultos", BERNARDO),
  ]),
  // Quarta
  slot(3, "12:10", "13:10", "Jiu-Jítsu Adultos", ANA),
  slot(3, "19:30", "20:30", "Feminino", BERNARDO, LUIZA),
  // Sexta
  slot(5, "06:00", "07:00", "Jiu-Jítsu No Gi", MATHEUS),
  slot(5, "12:10", "13:10", "Jiu-Jítsu Adultos", ANA),
  slot(5, "19:30", "20:30", "Jiu-Jítsu Adultos", BERNARDO),
  // Sábado
  slot(6, "09:10", "10:30", "Open Mat", BERNARDO),
];

// ---------------------------------------------------------------------------
// Código Sejja oficial (quadro da academia). Um fundamento por semana, em rodízio no Início.
// ---------------------------------------------------------------------------

export const codeIntro =
  "Isto não é uma lista de regras. É o que somos antes da técnica — em como chegamos, como tratamos o outro e como estamos presentes. Sejja vem de Seja. E começa aqui, a cada vez que se pisa no tatame.";

export const codePrinciples: Principle[] = [
  { title: "Seja pontual.", text: "O tempo do outro também é seu compromisso." },
  { title: "Seja humilde.", text: "Quem chega sabendo tudo para de aprender." },
  { title: "Seja gentil com quem começa.", text: "Você também já foi iniciante." },
  { title: "Seja disciplinado.", text: "A constância é a técnica mais avançada." },
  { title: "Seja respeitoso com quem te ensina.", text: "E com quem está aprendendo junto com você." },
  { title: "Seja cuidadoso com o tatame.", text: "É nele que tudo acontece." },
  { title: "Seja prudente.", text: "Saber a hora de parar também é técnica." },
  { title: "Seja um bom parceiro.", text: "No treino, você forma o outro tanto quanto a si mesmo." },
  { title: "Seja contido na força e generoso na intenção." },
  { title: "Seja resiliente.", text: "O tatame também ensina a perder." },
  { title: "Seja grato.", text: "Cada treino é um dia que você escolheu evoluir." },
  { title: "Seja presente.", text: "O jiu-jitsu só acontece no agora." },
];

/** Categorias do Método SEJJA. */
export const categories: PositionCategory[] = [
  "Base",
  "Guarda",
  "Passagem",
  "Raspagem",
  "Controle",
  "Finalização",
  "Defesa",
];
