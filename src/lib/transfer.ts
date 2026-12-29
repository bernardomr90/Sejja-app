"use client";

// Levar o conteúdo gravado no protótipo (modo demonstração, guardado no aparelho) para o banco.
// No protótipo, o professor exporta um arquivo; com o banco ligado, o admin importa o arquivo
// ou, no mesmo aparelho, traz direto o que ficou guardado nele.
// A importação usa as mesmas funções de gravação das telas e nunca sobrescreve o que já
// existe no banco.

import type { DemoDb } from "@/data/demo-content";
import type { PositionCategory } from "@/data/types";
import {
  fetchBonuses,
  fetchFundamentals,
  fetchLessons,
  fetchPositions,
  fetchProgramLessons,
  isDemo,
  saveBonus,
  saveFundamental,
  saveLesson,
  saveProgramLesson,
  type LessonDraft,
} from "./data";
import { lessonKey } from "./program";

const FORMAT = "sejja-prototipo";
const DEMO_DB_KEY = "sejja.demo.db";

interface ExportPosition {
  key: string;
  name: string;
  category: PositionCategory;
  steps: string[];
  commonMistakes: string[];
}
interface ExportVideo {
  title: string;
  url: string;
  positionKey?: string;
}
interface ExportContent {
  positionKeys: string[];
  videos: ExportVideo[];
}

export interface ContentExport {
  format: typeof FORMAT;
  version: 1;
  exportedAt: string;
  positions: ExportPosition[];
  fundamentals: { name: string; category: PositionCategory; steps: string[]; commonMistakes: string[]; videoUrl: string | null }[];
  lessons: (ExportContent & { theme: string; summary: string; coach: string; sessions: { date: string; time: string; className: string }[] })[];
  program: (ExportContent & { cycle: number; week: number; aula: number; title: string; summary: string })[];
  bonuses: (ExportContent & { title: string; summary: string; releaseAt: string })[];
}

/** O que foi gravado no protótipo, sem nada do aluno (anotações, favoritos, dúvidas, pesquisas). */
export function buildExport(db: DemoDb): ContentExport {
  const byId = new Map(db.positions.map((p) => [p.id, p]));
  const used = new Set<string>();
  const content = (positionIds: string[], videos: DemoDb["lessons"][number]["videos"]): ExportContent => {
    const keys = positionIds.filter((id) => byId.has(id));
    keys.forEach((k) => used.add(k));
    return {
      positionKeys: keys,
      videos: videos.map((v) => ({
        title: v.title,
        url: v.src,
        positionKey: v.positionId && keys.includes(v.positionId) ? v.positionId : undefined,
      })),
    };
  };

  const lessons = db.lessons.map((l) => ({
    theme: l.theme,
    summary: l.summary,
    coach: l.coach,
    sessions: l.sessions.map((s) => ({ date: s.date, time: s.time, className: s.className })),
    ...content(l.positionIds, l.videos),
  }));
  const program = Object.entries(db.program).map(([key, l]) => {
    const [cycle, week, aula] = key.split("-").map(Number);
    return { cycle, week, aula, title: l.title, summary: l.summary, ...content(l.positionIds, l.videos) };
  });
  const bonuses = db.bonuses.map((b) => ({ title: b.title, summary: b.summary, releaseAt: b.releaseAt, ...content(b.positionIds, b.videos) }));
  const fundamentals = [...db.fundamentals]
    .sort((a, b) => a.ord - b.ord)
    .filter((f) => byId.has(f.positionId))
    .map((f) => {
      const p = byId.get(f.positionId)!;
      return { name: p.name, category: p.category, steps: p.steps, commonMistakes: p.commonMistakes, videoUrl: f.videoUrl };
    });

  return {
    format: FORMAT,
    version: 1,
    exportedAt: new Date().toISOString(),
    positions: [...used].map((id) => {
      const p = byId.get(id)!;
      return { key: id, name: p.name, category: p.category, steps: p.steps, commonMistakes: p.commonMistakes };
    }),
    fundamentals,
    lessons,
    program,
    bonuses,
  };
}

/** Quantidades de um arquivo, para o resumo antes e depois de importar. */
export function exportCounts(e: ContentExport) {
  return {
    lessons: e.lessons.length,
    program: e.program.length,
    bonuses: e.bonuses.length,
    fundamentals: e.fundamentals.filter((f) => f.steps.length || f.commonMistakes.length || f.videoUrl).length,
    videos: [...e.lessons, ...e.program, ...e.bonuses].reduce((n, x) => n + x.videos.length, 0) + e.fundamentals.filter((f) => f.videoUrl).length,
  };
}

export const hasContent = (e: ContentExport) => Object.values(exportCounts(e)).some((n) => n > 0);

/** Lê e confere um arquivo exportado. */
export function parseExport(text: string): ContentExport {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error("Este arquivo não é um conteúdo exportado do protótipo.");
  }
  const e = data as Partial<ContentExport>;
  if (e?.format !== FORMAT || !Array.isArray(e.lessons) || !Array.isArray(e.program) || !Array.isArray(e.bonuses))
    throw new Error("Este arquivo não é um conteúdo exportado do protótipo.");
  return { positions: [], fundamentals: [], ...e } as ContentExport;
}

/** O que o protótipo deixou guardado neste aparelho (mesmo depois de ligar o banco). */
export function exportFromThisDevice(): ContentExport | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(DEMO_DB_KEY);
  if (!raw) return null;
  try {
    const db = JSON.parse(raw) as DemoDb;
    if (!db.positions || !db.program) return null;
    const e = buildExport({ ...db, lessons: db.lessons ?? [], bonuses: db.bonuses ?? [], fundamentals: db.fundamentals ?? [] });
    return hasContent(e) ? e : null;
  } catch {
    return null;
  }
}

/** Nome do arquivo: sejja-conteudo-AAAA-MM-DD.json */
export const exportFileName = (date: string) => `sejja-conteudo-${date}.json`;

const norm = (s: string) => s.trim().toLocaleLowerCase("pt-BR");

/** Leitura e gravação usadas na importação (as do banco; os testes passam outras). */
export interface ImportApi {
  fetchPositions: typeof fetchPositions;
  fetchFundamentals: typeof fetchFundamentals;
  fetchProgramLessons: typeof fetchProgramLessons;
  fetchLessons: typeof fetchLessons;
  fetchBonuses: typeof fetchBonuses;
  saveFundamental: typeof saveFundamental;
  saveProgramLesson: typeof saveProgramLesson;
  saveLesson: typeof saveLesson;
  saveBonus: typeof saveBonus;
}

const bankApi: ImportApi = {
  fetchPositions,
  fetchFundamentals,
  fetchProgramLessons,
  fetchLessons,
  fetchBonuses,
  saveFundamental,
  saveProgramLesson,
  saveLesson,
  saveBonus,
};

export interface ImportResult {
  lessons: number;
  program: number;
  bonuses: number;
  fundamentals: number;
  skipped: number;
}

/**
 * Importa no banco (só com o banco ligado; o RLS exige professor ou admin).
 * Posições com o mesmo nome são reaproveitadas. Nada do que já existe é sobrescrito:
 * aula do programa já gravada, aula do Diário com o mesmo tema e as mesmas datas, bônus com o
 * mesmo nome e a mesma liberação e Fundamento já preenchido ficam como estão.
 */
export async function importContent(
  e: ContentExport,
  onProgress?: (done: number, total: number) => void,
  api: ImportApi = bankApi,
): Promise<ImportResult> {
  if (api === bankApi && isDemo) throw new Error("A importação funciona só com o banco ligado.");
  const { fetchPositions, fetchFundamentals, fetchProgramLessons, fetchLessons, fetchBonuses } = api;
  const { saveFundamental, saveProgramLesson, saveLesson, saveBonus } = api;
  const result: ImportResult = { lessons: 0, program: 0, bonuses: 0, fundamentals: 0, skipped: 0 };
  const source = new Map(e.positions.map((p) => [p.key, p]));
  const byName = new Map<string, string>();
  const refreshNames = async () => {
    byName.clear();
    for (const p of await fetchPositions()) if (!byName.has(norm(p.name))) byName.set(norm(p.name), p.id);
  };

  const total = e.fundamentals.length + e.program.length + e.lessons.length + e.bonuses.length;
  let done = 0;
  const step = () => onProgress?.(++done, total);

  // Fundamentos: ligam-se aos do banco pelo nome.
  const fundamentals = await fetchFundamentals();
  for (const f of e.fundamentals) {
    const existing = fundamentals.find((x) => norm(x.position.name) === norm(f.name));
    const filled = f.steps.length || f.commonMistakes.length || f.videoUrl;
    if (existing) {
      const empty = !existing.position.steps.length && !existing.position.commonMistakes.length && !existing.videoUrl;
      if (filled && empty) {
        await saveFundamental({
          positionId: existing.position.id,
          name: existing.position.name,
          category: f.category,
          steps: f.steps,
          commonMistakes: f.commonMistakes,
          videoUrl: f.videoUrl ?? "",
        });
        result.fundamentals++;
      } else if (filled) result.skipped++;
    } else {
      await saveFundamental({ name: f.name, category: f.category, steps: f.steps, commonMistakes: f.commonMistakes, videoUrl: f.videoUrl ?? "" });
      result.fundamentals++;
    }
    step();
  }
  await refreshNames();

  // Posições e vídeos de uma aula, já com os ids do banco quando o nome existe.
  const draftContent = (c: ExportContent): Pick<LessonDraft, "positions" | "videos"> => {
    const keys = c.positionKeys.filter((k) => source.has(k));
    return {
      positions: keys.map((k) => {
        const p = source.get(k)!;
        const id = byName.get(norm(p.name));
        return id ? { id } : { name: p.name, category: p.category, steps: p.steps, commonMistakes: p.commonMistakes };
      }),
      videos: c.videos.map((v) => {
        const i = v.positionKey ? keys.indexOf(v.positionKey) : -1;
        return { title: v.title, url: v.url, positionIndex: i >= 0 ? i : undefined };
      }),
    };
  };

  const program = await fetchProgramLessons();
  for (const l of e.program) {
    if (program[lessonKey(l.cycle, l.week, l.aula)]) result.skipped++;
    else {
      await saveProgramLesson({ cycle: l.cycle, week: l.week, aula: l.aula, title: l.title, summary: l.summary, ...draftContent(l) });
      await refreshNames();
      result.program++;
    }
    step();
  }

  const dates = (s: { date: string }[]) => s.map((x) => x.date).sort().join(",");
  const lessons = await fetchLessons();
  for (const l of e.lessons) {
    if (lessons.some((x) => norm(x.theme) === norm(l.theme) && dates(x.sessions) === dates(l.sessions))) result.skipped++;
    else {
      await saveLesson({ theme: l.theme, summary: l.summary, coach: l.coach, sessions: l.sessions, ...draftContent(l) });
      await refreshNames();
      result.lessons++;
    }
    step();
  }

  const bonuses = await fetchBonuses();
  for (const b of e.bonuses) {
    if (bonuses.some((x) => norm(x.title) === norm(b.title) && Date.parse(x.releaseAt) === Date.parse(b.releaseAt))) result.skipped++;
    else {
      await saveBonus({ title: b.title, summary: b.summary, releaseAt: b.releaseAt, ...draftContent(b) });
      await refreshNames();
      result.bonuses++;
    }
    step();
  }
  return result;
}
