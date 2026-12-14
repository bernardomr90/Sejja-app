import { FavoriteButton } from "./FavoriteButton";
import type { Position } from "@/data/types";

export function PositionDetail({ position, index }: { position: Position; index?: number }) {
  return (
    <article id={position.id} className="rounded-2xl border border-line bg-surface p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="eyebrow">
            {index !== undefined && <span className="text-accent">{String(index + 1).padStart(2, "0")} · </span>}
            {position.category}
          </p>
          <h3 className="mt-1.5 text-[17px] font-medium leading-snug">{position.name}</h3>
        </div>
        <FavoriteButton positionId={position.id} />
      </div>
      {position.steps.length > 0 && (
        <ol className="mt-4 space-y-2.5">
          {position.steps.map((s, i) => (
            <li key={i} className="flex gap-3 text-[14px] leading-relaxed text-stone">
              <span className="w-4 shrink-0 pt-px text-[12px] tabular-nums text-muted">{i + 1}.</span>
              {s}
            </li>
          ))}
        </ol>
      )}
      {position.commonMistakes.length > 0 && (
        <div className="mt-4 border-t border-line pt-4">
          <p className="eyebrow mb-2">Erros comuns</p>
          <ul className="space-y-1.5">
            {position.commonMistakes.map((m, i) => (
              <li key={i} className="text-[14px] leading-relaxed text-paper">
                — {m}
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  );
}
