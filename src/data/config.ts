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

/** Professores (usados no formulário de registro de aula). */
export const coaches = ["Bernardo", "Luiza", "Rogério", "Matheus"];

/** Turmas de jiu-jítsu que entram no diário. */
export const classNames = [
  "SEJJA Training",
  "SEJJA No-Gi",
  "SEJJA Women",
  "SEJJA Flow",
  "SEJJA Rounds",
  "SEJJA Open",
];

/** Grade semanal de jiu-jítsu (fonte: grade de horários SEJJA). Kids, Conditioning e Recovery ficam fora do diário. */
export const schedule: ScheduleSlot[] = [
  ...[1, 3].flatMap((weekday) => [
    { weekday, time: "06:30", name: "SEJJA Training" },
    { weekday, time: "07:30", name: "SEJJA No-Gi" },
    { weekday, time: "08:30", name: "SEJJA Flow" },
    { weekday, time: "12:30", name: "SEJJA Flow" },
    { weekday, time: "19:00", name: "SEJJA Training" },
    { weekday, time: "20:00", name: "SEJJA Rounds" },
  ]),
  ...[2, 4].flatMap((weekday) => [
    { weekday, time: "06:30", name: "SEJJA Training" },
    { weekday, time: "08:30", name: "SEJJA Flow" },
    { weekday, time: "12:30", name: "SEJJA Flow" },
    { weekday, time: "19:00", name: "SEJJA Women" },
    { weekday, time: "20:00", name: "SEJJA No-Gi" },
  ]),
  { weekday: 5, time: "07:00", name: "SEJJA Flow" },
  { weekday: 5, time: "18:00", name: "SEJJA Open" },
  { weekday: 5, time: "19:30", name: "SEJJA Flow" },
  { weekday: 6, time: "10:00", name: "SEJJA Training" },
  { weekday: 6, time: "11:00", name: "SEJJA Open" },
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

/** Categorias do Método Raiz. */
export const categories: PositionCategory[] = [
  "Base",
  "Guarda",
  "Passagem",
  "Raspagem",
  "Controle",
  "Finalização",
  "Defesa",
];
