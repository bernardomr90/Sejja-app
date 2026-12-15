/**
 * Sistema de graduação da IBJJF, como referência para o aluno (Manual > Graduação).
 * Conferir com o documento oficial "Sistema de Graduação" antes de abrir aos alunos.
 * A graduação e os graus de cada aluno são registrados só no Next Fit.
 */

export const beltColors = {
  branca: "#F2F0EC",
  cinza: "#8E8E8E",
  amarela: "#D9B43A",
  laranja: "#D97A2B",
  verde: "#3F7A4E",
  azul: "#2F5DA8",
  roxa: "#5E3C8C",
  marrom: "#6B4428",
  preta: "#151515",
  vermelha: "#B3262E",
} as const;

export type BeltColor = keyof typeof beltColors;

export interface BeltSpec {
  name: string;
  color: BeltColor;
  /** Listra central no sentido do comprimento (faixas infantis de duas cores). */
  stripe?: BeltColor;
}

export interface KidsGroup {
  belts: BeltSpec[];
  minAge: number | null;
}

const kidsGroup = (color: BeltColor, label: string, minAge: number): KidsGroup => ({
  minAge,
  belts: [
    { name: `${label} e branca`, color, stripe: "branca" },
    { name: label, color },
    { name: `${label} e preta`, color, stripe: "preta" },
  ],
});

export const kidsGroups: KidsGroup[] = [
  { minAge: null, belts: [{ name: "Branca", color: "branca" }] },
  kidsGroup("cinza", "Cinza", 4),
  kidsGroup("amarela", "Amarela", 7),
  kidsGroup("laranja", "Laranja", 10),
  kidsGroup("verde", "Verde", 13),
];

export interface AdultBelt extends BeltSpec {
  minAge: number | null;
  /** Tempo mínimo na faixa antes da próxima. */
  minTime: string | null;
}

export const adultBelts: AdultBelt[] = [
  { name: "Branca", color: "branca", minAge: null, minTime: "Sem tempo mínimo" },
  { name: "Azul", color: "azul", minAge: 16, minTime: "2 anos na faixa" },
  { name: "Roxa", color: "roxa", minAge: 16, minTime: "1 ano e meio na faixa" },
  { name: "Marrom", color: "marrom", minAge: 18, minTime: "1 ano na faixa" },
  { name: "Preta", color: "preta", minAge: 19, minTime: null },
];

export const degreesText =
  "Dentro de cada faixa, da branca à marrom, a evolução é marcada por até 4 graus: listras brancas na ponteira preta da faixa. Na SEJJA, os graus são as etapas de progressão dentro de cada faixa.";

export const blackBeltText =
  "A faixa preta tem a ponteira vermelha e recebe do 1º ao 6º grau. São 3 anos entre os três primeiros graus e 5 anos entre o 4º e o 6º.";

export const masterBelts: BeltSpec[] = [
  { name: "Vermelha e preta · 7º grau", color: "vermelha", stripe: "preta" },
  { name: "Vermelha e branca · 8º grau", color: "vermelha", stripe: "branca" },
  { name: "Vermelha · 9º e 10º grau", color: "vermelha" },
];

export const houseNote = "Na SEJJA, a graduação e os graus são decididos pelos professores e registrados no Next Fit.";
export const graduationSource = "Fonte: IBJJF, Sistema de Graduação.";
