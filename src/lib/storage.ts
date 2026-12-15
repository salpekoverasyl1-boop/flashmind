import { z } from "zod";
import type { Deck } from "./types";

/*
 * Раньше колоды хранились в localStorage. Теперь данные живут в Neon Postgres,
 * а этот модуль нужен только для разового переноса старых колод в базу.
 */

export const STORAGE_KEY = "flashmind.decks.v1";
const BACKUP_KEY = `${STORAGE_KEY}.backup`;

const cardSchema = z.object({
  id: z.string(),
  front: z.string(),
  back: z.string(),
  box: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]),
  dueAt: z.number(),
  reviews: z.number(),
  correct: z.number(),
});

const deckSchema = z.object({
  id: z.string(),
  name: z.string(),
  createdAt: z.number(),
  cards: z.array(z.unknown()),
});

/**
 * Разбирает сохранённые данные. Повреждённая карточка или колода отбрасывается
 * по отдельности, чтобы одна ошибка не стёрла все колоды пользователя.
 */
export function parseStoredDecks(raw: string): {
  decks: Deck[];
  damaged: boolean;
} {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return { decks: [], damaged: true };
  }
  if (!Array.isArray(data)) return { decks: [], damaged: true };

  let damaged = false;
  const decks: Deck[] = [];
  for (const item of data) {
    const deck = deckSchema.safeParse(item);
    if (!deck.success) {
      damaged = true;
      continue;
    }
    const cards = deck.data.cards.flatMap((c) => {
      const card = cardSchema.safeParse(c);
      if (!card.success) damaged = true;
      return card.success ? [card.data] : [];
    });
    decks.push({ ...deck.data, cards });
  }
  return { decks, damaged };
}

/** Читает колоды из localStorage. Если данные повреждены, исходник сохраняется в резервную копию. */
export function loadDecks(): Deck[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const { decks, damaged } = parseStoredDecks(raw);
    if (damaged) window.localStorage.setItem(BACKUP_KEY, raw);
    return decks;
  } catch {
    return [];
  }
}

export function saveDecks(decks: Deck[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(decks));
  } catch {
    // Хранилище переполнено или запрещено.
  }
}

/** Удаляет старые локальные колоды после переноса в базу. */
export function clearLocalDecks(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Нечего удалять.
  }
}
