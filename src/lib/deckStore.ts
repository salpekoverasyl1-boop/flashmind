import { STORAGE_KEY, loadDecks, saveDecks } from "./storage";
import type { Deck } from "./types";

/**
 * Маленькое внешнее хранилище для useSyncExternalStore:
 * держит колоды в памяти, синхронизирует их с localStorage и уведомляет подписчиков.
 */
const EMPTY: Deck[] = [];
let decks: Deck[] | null = null;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((l) => l());
}

/** Изменения из другой вкладки: перечитываем localStorage, чтобы не затереть их старыми данными. */
function handleStorage(e: StorageEvent) {
  if (e.key !== STORAGE_KEY) return;
  decks = loadDecks();
  notify();
}

export function subscribe(listener: () => void): () => void {
  if (listeners.size === 0 && typeof window !== "undefined") window.addEventListener("storage", handleStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && typeof window !== "undefined") window.removeEventListener("storage", handleStorage);
  };
}

export function getSnapshot(): Deck[] {
  if (decks === null) decks = loadDecks();
  return decks;
}

export function getServerSnapshot(): Deck[] {
  return EMPTY;
}

export function setDecks(update: (current: Deck[]) => Deck[]): void {
  decks = update(getSnapshot());
  saveDecks(decks);
  notify();
}
