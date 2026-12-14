"use client";

// Armazenamento no aparelho (Fase 1, sem servidor).
// - Aulas criadas, anotações, favoritos e dúvidas: localStorage.
// - Vídeos enviados da galeria: IndexedDB (localStorage tem limite de ~5 MB).
// Na Fase 2 este módulo é trocado por chamadas à API/banco, mantendo os hooks.

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { lessons as mockLessons, sampleQuestions } from "@/data/mock";
import type { Lesson, Question, StudentNote } from "@/data/types";

const KEYS = {
  lessons: "sejja.lessons",
  notes: "sejja.notes",
  favorites: "sejja.favorites",
  questions: "sejja.questions",
} as const;
type Key = (typeof KEYS)[keyof typeof KEYS];

// ---------------------------------------------------------------------------
// localStorage reativo
// ---------------------------------------------------------------------------

const listeners = new Set<() => void>();
const cache = new Map<Key, { raw: string | null; value: unknown }>();

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = () => cb();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

function read<T>(key: Key, fallback: T): T {
  const raw = window.localStorage.getItem(key);
  const hit = cache.get(key);
  if (hit && hit.raw === raw) return hit.value as T;
  let value: T = fallback;
  if (raw) {
    try {
      value = JSON.parse(raw) as T;
    } catch {
      value = fallback;
    }
  }
  cache.set(key, { raw, value });
  return value;
}

function write<T>(key: Key, value: T) {
  window.localStorage.setItem(key, JSON.stringify(value));
  listeners.forEach((l) => l());
}

const EMPTY_LESSONS: Lesson[] = [];
const EMPTY_NOTES: Record<string, StudentNote> = {};
const EMPTY_IDS: string[] = [];
const EMPTY_QUESTIONS: Question[] = [];

function useStored<T>(key: Key, fallback: T): T {
  return useSyncExternalStore(
    subscribe,
    () => read(key, fallback),
    () => fallback,
  );
}

/** true depois de montar no cliente (evita piscar conteúdo do servidor). */
export function useHydrated() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

// ---------------------------------------------------------------------------
// Aulas
// ---------------------------------------------------------------------------

const byDateDesc = (a: Lesson, b: Lesson) =>
  b.date.localeCompare(a.date) || b.time.localeCompare(a.time);

/** Aulas do mock + aulas registradas no aparelho, da mais recente para a mais antiga. */
export function useLessons(): Lesson[] {
  const local = useStored(KEYS.lessons, EMPTY_LESSONS);
  return useMemo(() => [...local, ...mockLessons].sort(byDateDesc), [local]);
}

export function useLesson(id: string | null): Lesson | undefined {
  const all = useLessons();
  return id ? all.find((l) => l.id === id) : undefined;
}

export function saveLesson(lesson: Lesson) {
  const local = read(KEYS.lessons, EMPTY_LESSONS);
  const next = local.some((l) => l.id === lesson.id)
    ? local.map((l) => (l.id === lesson.id ? lesson : l))
    : [{ ...lesson, local: true }, ...local];
  write(KEYS.lessons, next);
}

export async function deleteLesson(id: string) {
  const local = read(KEYS.lessons, EMPTY_LESSONS);
  const lesson = local.find((l) => l.id === id);
  write(
    KEYS.lessons,
    local.filter((l) => l.id !== id),
  );
  for (const v of lesson?.videos ?? []) if (v.localId) await deleteVideo(v.localId);
}

// ---------------------------------------------------------------------------
// Anotações
// ---------------------------------------------------------------------------

export function useNotes(): Record<string, StudentNote> {
  return useStored(KEYS.notes, EMPTY_NOTES);
}

export function saveNote(lessonId: string, text: string) {
  const notes = { ...read(KEYS.notes, EMPTY_NOTES) };
  if (text.trim()) notes[lessonId] = { lessonId, text, updatedAt: new Date().toISOString() };
  else delete notes[lessonId];
  write(KEYS.notes, notes);
}

// ---------------------------------------------------------------------------
// Favoritos (posições)
// ---------------------------------------------------------------------------

export function useFavorites(): string[] {
  return useStored(KEYS.favorites, EMPTY_IDS);
}

export function toggleFavorite(positionId: string) {
  const favs = read(KEYS.favorites, EMPTY_IDS);
  write(
    KEYS.favorites,
    favs.includes(positionId) ? favs.filter((f) => f !== positionId) : [...favs, positionId],
  );
}

// ---------------------------------------------------------------------------
// Dúvidas ao professor
// ---------------------------------------------------------------------------

export function useQuestions(): Question[] {
  const local = useStored(KEYS.questions, EMPTY_QUESTIONS);
  return useMemo(
    () => [...local, ...sampleQuestions].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [local],
  );
}

export function sendQuestion(q: Omit<Question, "id" | "createdAt">) {
  const local = read(KEYS.questions, EMPTY_QUESTIONS);
  write(KEYS.questions, [
    { ...q, id: newId("q"), createdAt: new Date().toISOString() },
    ...local,
  ]);
}

// ---------------------------------------------------------------------------
// Vídeos (IndexedDB)
// ---------------------------------------------------------------------------

const DB_NAME = "sejja";
const STORE = "videos";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const req = fn(db.transaction(STORE, mode).objectStore(STORE));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function storeVideo(file: Blob): Promise<string> {
  const id = newId("vid");
  await tx("readwrite", (s) => s.put(file, id));
  return id;
}

export function deleteVideo(id: string) {
  return tx("readwrite", (s) => s.delete(id));
}

/** URL tocável para um vídeo salvo no aparelho. */
export function useVideoUrl(localId?: string): { url: string | null; missing: boolean } {
  const [state, setState] = useState<{ url: string | null; missing: boolean }>({ url: null, missing: false });
  useEffect(() => {
    if (!localId) return;
    let url: string | null = null;
    let alive = true;
    tx<Blob | undefined>("readonly", (s) => s.get(localId))
      .then((blob) => {
        if (!alive) return;
        if (!blob) return setState({ url: null, missing: true });
        url = URL.createObjectURL(blob);
        setState({ url, missing: false });
      })
      .catch(() => alive && setState({ url: null, missing: true }));
    return () => {
      alive = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [localId]);
  return state;
}

// ---------------------------------------------------------------------------

export function newId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
