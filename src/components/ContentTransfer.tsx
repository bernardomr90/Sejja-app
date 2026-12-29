"use client";

import { useRef, useState } from "react";
import { FormError } from "./States";
import { nowInRio } from "@/lib/dates";
import {
  exportCounts,
  exportFileName,
  exportFromThisDevice,
  importContent,
  parseExport,
  type ContentExport,
  type ImportResult,
} from "@/lib/transfer";

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

function summary(e: ContentExport) {
  const c = exportCounts(e);
  return [
    c.lessons && plural(c.lessons, "aula do Diário", "aulas do Diário"),
    c.program && plural(c.program, "aula do programa", "aulas do programa"),
    c.bonuses && plural(c.bonuses, "bônus", "bônus"),
    c.fundamentals && plural(c.fundamentals, "fundamento", "fundamentos"),
    c.videos && plural(c.videos, "vídeo", "vídeos"),
  ]
    .filter(Boolean)
    .join(", ");
}

/** Protótipo: o professor baixa (ou compartilha) um arquivo com o que gravou neste aparelho. */
export function ExportContent() {
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const content = exportFromThisDevice();

  async function run() {
    setError(null);
    const e = exportFromThisDevice();
    if (!e) return setError("Nada gravado neste aparelho ainda.");
    const name = exportFileName(nowInRio().date);
    const file = new File([JSON.stringify(e, null, 2)], name, { type: "application/json" });
    try {
      // No celular, abre "Compartilhar" (salvar em Arquivos, mandar pelo WhatsApp ou e-mail).
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: "Conteúdo do app SEJJA" });
      } else {
        const url = URL.createObjectURL(file);
        const a = document.createElement("a");
        a.href = url;
        a.download = name;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
      setDone(true);
    } catch (err) {
      if ((err as Error).name !== "AbortError") setError("Não foi possível exportar. Tente de novo.");
    }
  }

  return (
    <div className="rounded-2xl border border-line px-5 py-4">
      <p className="text-[15px] font-medium">Exportar o que gravei</p>
      <p className="mt-1 text-[13px] leading-relaxed text-muted">
        {content
          ? `Neste aparelho: ${summary(content)}. O arquivo leva tudo para o banco quando ele for ligado.`
          : "Nada gravado neste aparelho ainda."}
      </p>
      {content && (
        <button type="button" onClick={run} className="mt-3 rounded-full border border-graphite px-4 py-2 text-[13px] text-stone">
          Exportar arquivo
        </button>
      )}
      {done && <p className="mt-2 text-[12px] text-muted">Arquivo pronto. Guarde-o até o banco ser ligado.</p>}
      {error && <FormError>{error}</FormError>}
    </div>
  );
}

/** Banco ligado: o admin traz o conteúdo do protótipo, deste aparelho ou de um arquivo. */
export function ImportContent() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [local] = useState(() => exportFromThisDevice());
  const [busy, setBusy] = useState<string | null>(null);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function run(e: ContentExport) {
    if (!confirm(`Importar para o banco: ${summary(e)}? O que já existe no banco não muda.`)) return;
    setError(null);
    setResult(null);
    setBusy("Importando...");
    try {
      setResult(await importContent(e, (n, total) => setBusy(`Importando ${n} de ${total}...`)));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(null);
    }
  }

  async function fromFile(f: File | undefined) {
    if (!f) return;
    try {
      await run(parseExport(await f.text()));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div className="mt-8 rounded-2xl border border-line px-5 py-4">
      <p className="text-[15px] font-medium">Importar do protótipo</p>
      <p className="mt-1 text-[13px] leading-relaxed text-muted">
        Traz para o banco as aulas, os bônus e os fundamentos gravados no protótipo. O que já existe no banco não muda.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {local && (
          <button
            type="button"
            disabled={!!busy}
            onClick={() => run(local)}
            className="rounded-full bg-paper px-4 py-2 text-[13px] font-medium text-ink disabled:opacity-50"
          >
            Deste aparelho ({summary(local)})
          </button>
        )}
        <button
          type="button"
          disabled={!!busy}
          onClick={() => fileRef.current?.click()}
          className="rounded-full border border-graphite px-4 py-2 text-[13px] text-stone disabled:opacity-50"
        >
          Escolher arquivo
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          aria-label="Arquivo exportado do protótipo"
          onChange={(ev) => fromFile(ev.target.files?.[0])}
        />
      </div>
      {busy && <p className="mt-2 text-[12px] text-muted">{busy}</p>}
      {result && (
        <p className="mt-2 text-[13px] text-stone" aria-live="polite">
          Importado:{" "}
          {[
            plural(result.lessons, "aula do Diário", "aulas do Diário"),
            plural(result.program, "aula do programa", "aulas do programa"),
            plural(result.bonuses, "bônus", "bônus"),
            plural(result.fundamentals, "fundamento", "fundamentos"),
          ].join(", ")}
          .{result.skipped > 0 && ` ${result.skipped} já existiam no banco e ficaram como estavam.`}
        </p>
      )}
      {error && <FormError>{error}</FormError>}
    </div>
  );
}
