// Símbolo SEJJA: dois "J" espelhados formando o tatame.
// Vetorizado a partir de public/brand/sejja-simbolo-*.png.

export function Symbol({ className = "h-5 w-auto", title = "SEJJA" }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 1252 847" className={className} role="img" aria-label={title} fill="none">
      <g stroke="currentColor" strokeWidth={84} strokeLinecap="round" strokeLinejoin="miter">
        <path d="M393 805 H42 V42 H696 V253" />
        <path d="M860 42 H1210 V805 H557 V594" />
      </g>
    </svg>
  );
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <Symbol className="h-[18px] w-auto" />
      <span className="text-[13px] font-semibold tracking-[0.42em]">SEJJA</span>
    </span>
  );
}
