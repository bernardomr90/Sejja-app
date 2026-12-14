import type { ReactNode } from "react";

export function Card({
  children,
  className = "",
  tone = "default",
  padding = "p-5",
}: {
  children: ReactNode;
  className?: string;
  tone?: "default" | "light" | "accent";
  /** Classe de padding do cartão (ex.: "p-6", "p-0"). */
  padding?: string;
}) {
  const tones = {
    default: "bg-surface border border-line text-paper",
    light: "bg-paper text-ink",
    accent: "bg-accent text-ink",
  } as const;
  return <section className={`rounded-2xl ${padding} ${tones[tone]} ${className}`}>{children}</section>;
}
