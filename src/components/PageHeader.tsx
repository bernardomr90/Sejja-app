import { AccountButton } from "./AccountButton";
import { Wordmark } from "./Logo";

export function PageHeader({ eyebrow, title, subtitle }: { eyebrow?: string; title: string; subtitle?: string }) {
  return (
    <header className="pt-safe mb-8">
      <div className="mb-10 flex items-center justify-between">
        <Wordmark className="text-paper" />
        <AccountButton />
      </div>
      {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
      <h1 className="text-[30px] font-semibold leading-[1.1] tracking-[-0.02em]">{title}</h1>
      {subtitle && <p className="mt-3 text-[15px] leading-relaxed text-stone">{subtitle}</p>}
    </header>
  );
}

export function SectionTitle({ children, aside }: { children: string; aside?: string }) {
  return (
    <div className="mb-3 mt-10 flex items-baseline justify-between">
      <h2 className="eyebrow">{children}</h2>
      {aside && <span className="text-xs text-muted">{aside}</span>}
    </div>
  );
}
