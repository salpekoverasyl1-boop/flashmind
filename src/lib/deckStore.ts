import { loadDecks, saveDecks } from "./storage";
import type { Deck } from "./types";

/**
 * Маленькое внешнее хранилище для useSyncExternalStore:
 * держит колоды в памяти, синхронизирует их с localStorage и уведомляет подписчиков.
 */
const EMPTY: Deck[] = [];
let decks: Deck[] | null = null;
const listeners = new Set<() => void>();

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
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
  listeners.forEach((l) => l());
}
