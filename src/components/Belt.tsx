import { beltColors, type BeltSpec } from "@/data/graduation";

/** Desenho de uma faixa: cor, listra central (infantis), ponteira e graus. */
export function Belt({ belt, degrees = 0, bar = true, className = "" }: { belt: BeltSpec; degrees?: number; bar?: boolean; className?: string }) {
  const W = 240;
  const H = 28;
  const fill = beltColors[belt.color];
  const black = belt.color === "preta";
  // Faixas de mestre não têm ponteira; a preta tem ponteira vermelha.
  const barColor = black ? beltColors.vermelha : beltColors.preta;
  const barX = W - 78;
  const barW = 50;
  const label = `Faixa ${belt.name.toLowerCase()}${degrees ? `, ${degrees} ${degrees === 1 ? "grau" : "graus"}` : ""}`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={`h-auto w-full ${className}`} role="img" aria-label={label}>
      <rect x={0.5} y={0.5} width={W - 1} height={H - 1} rx={4} fill={fill} stroke="#5a5b5a" />
      {belt.stripe && <rect x={1} y={H / 2 - 3.5} width={W - 2} height={7} fill={beltColors[belt.stripe]} />}
      {bar && (
        <>
          <rect x={barX} y={1} width={barW} height={H - 2} fill={barColor} />
          {black && (
            <>
              <rect x={barX - 3} y={1} width={3} height={H - 2} fill={beltColors.branca} />
              <rect x={barX + barW} y={1} width={3} height={H - 2} fill={beltColors.branca} />
            </>
          )}
          {Array.from({ length: degrees }, (_, i) => (
            <rect key={i} x={barX + barW - 7 - i * 7} y={1} width={3.5} height={H - 2} fill={beltColors.branca} />
          ))}
        </>
      )}
    </svg>
  );
}
