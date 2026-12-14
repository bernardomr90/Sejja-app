"use client";

// Armazenamento no aparelho (Fase 1, sem servidor).
// Aulas criadas, anotações, favoritos e dúvidas ficam em localStorage.
// Os vídeos ficam no YouTube (não listado); aqui só guardamos o link.
// Na Fase 2 este módulo é trocado por chamadas à API/banco, mantendo os hooks.

import { useMemo, useSyncExternalStore } from "react";
import { lessons as mockLessons, sampleQuestions } from "@/data/mock";
import type { Lesson, Question, Session, StudentNote } from "@/data/types";

const KEYS = {
  lessons: "sejja.lessons",
  notes: "sejja.notes",
  favorites: "sejja.favorites",
  questions: "sejja.questions",
  session: "sejja.session",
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

export function deleteLesson(id: string) {
  write(
    KEYS.lessons,
    read(KEYS.lessons, EMPTY_LESSONS).filter((l) => l.id !== id),
  );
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
// Sessão (Fase 1: simulada; na Fase 2, login por link no e-mail)
// ---------------------------------------------------------------------------

const NO_SESSION: Session | null = null;

export function useSession(): Session | null {
  return useStored<Session | null>(KEYS.session, NO_SESSION);
}

export function signIn(session: Session) {
  write(KEYS.session, session);
}

export function signOut() {
  window.localStorage.removeItem(KEYS.session);
  listeners.forEach((l) => l());
}

// ---------------------------------------------------------------------------

export function newId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
