import type { DeckFile } from "./validation";
import type { Deck } from "./types";

/** Превращает колоду в переносимый файл: только содержимое карточек, без прогресса. */
export function toDeckFile(deck: Deck): DeckFile {
  return {
    app: "flashmind",
    version: 1,
    name: deck.name,
    cards: deck.cards.map(({ front, back }) => ({ front, back })),
  };
}

/** Безопасное имя файла из названия колоды. */
export function deckFileName(name: string): string {
  const slug = name.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "");
  return `${slug || "deck"}.flashmind.json`;
}
