import type { Belt as BeltColor } from "@/data/types";

const beltFill: Record<BeltColor, string> = {
  branca: "#EDEBE7",
  azul: "#2F4B78",
  roxa: "#4C3D66",
  marrom: "#5B4434",
  preta: "#111111",
};

export const beltLabel: Record<BeltColor, string> = {
  branca: "Faixa branca",
  azul: "Faixa azul",
  roxa: "Faixa roxa",
  marrom: "Faixa marrom",
  preta: "Faixa preta",
};

/** Faixa desenhada com a ponteira e os graus (fitas brancas). */
export function Belt({
  belt,
  degree,
  size = "lg",
}: {
  belt: BeltColor;
  degree: number;
  size?: "lg" | "sm";
}) {
  const tip = belt === "preta" ? "#9B2C2C" : "#111111";
  const h = size === "lg" ? "h-9" : "h-3";
  const stripe = size === "lg" ? "w-[5px]" : "w-[2px]";
  const tipW = size === "lg" ? "w-[38%]" : "w-[40%]";
  return (
    <div
      className={`relative flex ${h} w-full overflow-hidden rounded-[3px] ${belt === "preta" ? "ring-1 ring-graphite" : ""}`}
      style={{ background: beltFill[belt] }}
      aria-label={`${beltLabel[belt]}, ${degree} ${degree === 1 ? "grau" : "graus"}`}
      role="img"
    >
      <div className={`absolute right-[10%] top-0 flex h-full ${tipW} items-center justify-start gap-[10%] px-[6%]`} style={{ background: tip }}>
        {Array.from({ length: 4 }, (_, i) => (
          <span key={i} className={`h-full ${stripe} ${i < degree ? "bg-paper" : "bg-transparent"}`} />
        ))}
      </div>
    </div>
  );
}
