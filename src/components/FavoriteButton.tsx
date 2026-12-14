"use client";

import { toggleFavorite, useFavorites } from "@/lib/data";

export function FavoriteButton({ positionId }: { positionId: string }) {
  const favs = useFavorites();
  const on = favs.includes(positionId);
  return (
    <button
      type="button"
      onClick={() => toggleFavorite(positionId).catch(() => {})}
      aria-pressed={on}
      aria-label={on ? "Remover dos favoritos" : "Salvar nos favoritos"}
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors ${
        on ? "border-accent bg-accent text-ink" : "border-line text-muted hover:border-graphite"
      }`}
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill={on ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.6} strokeLinejoin="round">
        <path d="M6.5 4h11v16l-5.5-4-5.5 4z" />
      </svg>
    </button>
  );
}
