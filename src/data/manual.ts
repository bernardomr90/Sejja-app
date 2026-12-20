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
    summary: "Entrada e saída, kimono e higiene, conduta no treino e segurança.",
    rules: [
      {
        group: "Entrada e saída",
        items: [
          "Saúde o tatame ao entrar e ao sair.",
          "Ao entrar, cumprimente todos no tatame, em ordem de graduação: primeiro o professor, depois das faixas mais altas às mais baixas.",
          "Chegue no horário. Se atrasar, aguarde na borda até o professor autorizar a entrada.",
          "Peça permissão ao professor para sair do tatame, mesmo por pouco tempo.",
          "Não pise no tatame calçado. Fora dele, use chinelo.",
        ],
      },
      {
        group: "Kimono e higiene",
        items: [
          "Kimono limpo a cada treino: lavado e seco.",
          "Kimono fechado e faixa amarrada durante todo o treino. Se soltar, pare e amarre de novo.",
          "No No Gi, use rash guard e bermuda sem bolsos nem zíperes.",
          "Unhas das mãos e dos pés curtas e limpas.",
          "Sem acessórios no treino: anéis, brincos, relógios, correntes e piercings ficam fora.",
          "Corte ou ferida, cubra com curativo. Com doença de pele contagiosa, não treine até a liberação médica.",
        ],
      },
      {
        group: "Durante o treino",
        items: [
          "O celular fica fora do tatame.",
          "Enquanto o professor explica, silêncio e atenção.",
          "Treino não se comenta: o que acontece no tatame fica no tatame, e o desempenho dos colegas não é assunto fora dele.",
          "Respeite o espaço das outras duplas. Se chegarem perto, parem e voltem ao centro.",
        ],
      },
      {
        group: "Segurança",
        items: [
          "Bateu, soltou. O tapinha ou o pedido de parar é respeitado na hora.",
          "Ajuste a intensidade ao parceiro: mais leve com iniciantes e com quem é menor ou mais leve.",
          "Lesionado, avise o professor e o parceiro antes de começar.",
          "Técnicas não permitidas para a sua faixa, pelas regras da IBJJF, não são usadas no treino.",
        ],
      },
    ],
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
