import { codeIntro, codePrinciples } from "@/data/config";

/** Código Sejja, no estilo do quadro da academia: introdução e fundamentos numerados. */
export function CodeSejja() {
  return (
    <div>
      <p className="text-[15px] leading-relaxed text-stone">{codeIntro}</p>
      <ol className="mt-6 divide-y divide-line border-t border-line">
        {codePrinciples.map((p, i) => (
          <li key={p.title} className="grid grid-cols-[44px_1fr] gap-3 py-4">
            <span className="text-[26px] font-semibold leading-none tracking-[-0.02em] text-accent tabular-nums">
              {String(i + 1).padStart(2, "0")}
            </span>
            <div>
              <p className="text-[15px] font-medium leading-snug">{p.title}</p>
              {p.text && <p className="mt-1 text-[14px] leading-relaxed text-stone">{p.text}</p>}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
