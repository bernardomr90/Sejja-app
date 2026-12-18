import type { ProgramBlock } from "./types";

/**
 * Programa do Método Raiz: ciclo fixo de 16 semanas (fonte: "05 · As 16 semanas", SEJJA).
 * Referência: a semana de 14 a 19/12/2026 foi a semana 07 (Passagem II), então a semana 01
 * começou em 2/11/2026. O ciclo segue contando toda semana, sem pausa em recesso.
 */
export const programStart = "2026-11-02";

/** Número do ciclo que começou em programStart. O Ciclo 1 foi de 13/07 a 31/10/2026. */
export const programStartCycle = 2;

/**
 * Hora em que o conteúdo de cada semana abre para os alunos: depois da primeira turma da
 * segunda-feira (06:00). Mesma regra da função program_week_open em supabase/schema.sql.
 */
export const programReleaseTime = "06:00";

export const programBlocks: ProgramBlock[] = [
  {
    title: "Bloco 1 · Fundamento",
    weeks: [
      { n: 1, theme: "Guarda fechada", description: "A guarda que todo aluno usa primeiro. Base de tudo." },
      { n: 2, theme: "Meia-guarda", description: "O que sobra quando a fechada abre." },
      { n: 3, theme: "Passagem I", description: "Passar a fechada e a meia-guarda.", highlight: true },
      { n: 4, theme: "Cem quilos", description: "O destino de toda passagem." },
    ],
  },
  {
    title: "Bloco 2 · Abertura",
    weeks: [
      { n: 5, theme: "Guarda aberta", description: "Distância, pegada e enquadramento. A guarda que exige jogo." },
      { n: 6, theme: "De La Riva", description: "Primeira guarda aberta com nome próprio. Nasce da aberta." },
      { n: 7, theme: "Passagem II", description: "Passar a aberta e a De La Riva.", highlight: true },
      { n: 8, theme: "Montada", description: "O degrau acima do cem quilos." },
    ],
  },
  {
    title: "Bloco 3 · Elevação",
    weeks: [
      { n: 9, theme: "Guarda de gancho", description: "Guarda sentada. Muda o eixo do jogo de baixo." },
      { n: 10, theme: "Laçada", description: "Controle de manga e perna. Parente direta da aberta." },
      { n: 11, theme: "Passagem III", description: "Passar o gancho e a laçada.", highlight: true },
      { n: 12, theme: "Pegada nas costas", description: "O que a passagem entrega quando o de baixo vira." },
    ],
  },
  {
    title: "Bloco 4 · Fechamento",
    weeks: [
      { n: 13, theme: "Aranha", description: "Última guarda de pegada dupla. Fecha a família da aberta." },
      { n: 14, theme: "Guarda X", description: "Nasce da De La Riva e do gancho. Fecha a família da guarda sentada." },
      { n: 15, theme: "Passagem IV", description: "Passar a aranha e a X. Integração das quatro passagens.", highlight: true },
      { n: 16, theme: "Joelho na barriga", description: "O eixo de mobilidade entre cem quilos, montada e costas. Fecha o mapa do topo." },
    ],
  },
];

export const programNote = "Ao fim da semana 16 o ciclo reinicia na guarda fechada.";
