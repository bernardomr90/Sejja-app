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
// Código SEJJA. Um princípio por semana, em rodízio.
// Texto provisório: substituir pelo texto oficial dos sócios.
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
