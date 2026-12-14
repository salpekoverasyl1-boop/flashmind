import { z } from "zod";
import type { Deck } from "./types";

const STORAGE_KEY = "flashmind.decks.v1";

const storedDecksSchema = z.array(
  z.object({
    id: z.string(),
    name: z.string(),
    createdAt: z.number(),
    cards: z.array(
      z.object({
        id: z.string(),
        front: z.string(),
        back: z.string(),
        box: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]),
        dueAt: z.number(),
        reviews: z.number(),
        correct: z.number(),
      }),
    ),
  }),
);

/** Читает колоды из localStorage. Повреждённые данные игнорируются. */
export function loadDecks(): Deck[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = storedDecksSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : [];
  } catch {
    return [];
  }
}

export function saveDecks(decks: Deck[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(decks));
  } catch {
    // Хранилище переполнено или запрещено — приложение продолжит работать в памяти.
  }
}
