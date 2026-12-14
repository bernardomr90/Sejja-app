import type { ReactNode } from "react";

export function Loading({ label = "Carregando..." }: { label?: string }) {
  return (
    <p className="py-10 text-center text-[14px] text-muted" aria-live="polite">
      {label}
    </p>
  );
}

export function ErrorBox({ error, retry }: { error: unknown; retry?: () => void }) {
  return (
    <div role="alert" className="rounded-2xl border border-line p-6 text-center">
      <p className="text-[14px] leading-relaxed text-stone">
        {error instanceof Error ? error.message : "Algo deu errado. Tente de novo."}
      </p>
      {retry && (
        <button type="button" onClick={retry} className="mt-4 text-[14px] text-paper underline underline-offset-4">
          Tentar de novo
        </button>
      )}
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-line p-6 text-center text-[14px] leading-relaxed text-muted">
      {children}
    </div>
  );
}

/** Mensagem de erro em formulários. */
export function FormError({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="text-[14px] leading-relaxed text-[#C38E55]">
      {children}
    </p>
  );
}
