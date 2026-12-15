import type { ManualSection } from "./types";

/**
 * Manual do aluno. Só a estrutura por enquanto: os textos oficiais serão enviados
 * pelos sócios. Para preencher, inclua os parágrafos em `body` (um item por parágrafo).
 * O Código de ética mostra o Código Sejja de `codePrinciples` (src/data/config.ts).
 */
export const manualSections: ManualSection[] = [
  {
    id: "comportamento",
    title: "Comportamento e postura",
    summary: "Como agir dentro e fora do tatame: pontualidade, higiene, respeito ao colega e ao professor.",
  },
  {
    id: "etica",
    title: "Código de ética",
    summary: "O Código Sejja: os 12 fundamentos da casa.",
    component: "code",
  },
  {
    id: "tatame",
    title: "Regras do tatame",
    summary: "Entrada e saída, cumprimento, uso do kimono, treino com o colega e segurança no rola.",
  },
  {
    id: "faixas",
    title: "Graduação: faixas e graus",
    summary: "O sistema de faixas e graus da IBJJF, com idades mínimas e tempos de cada faixa.",
    component: "graduation",
  },
  {
    id: "graduacao-sejja",
    title: "Graduação na SEJJA",
    summary: "Como os professores avaliam a evolução de cada aluno e quando acontecem as graduações.",
  },
];

export const manualPending = "Texto em elaboração pelos professores da SEJJA.";
