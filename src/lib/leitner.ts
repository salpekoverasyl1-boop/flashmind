import type { Box, Card, CardDraft, Deck } from "./types";

const DAY = 24 * 60 * 60 * 1000;

/** Через сколько дней повторять карточку из каждой коробки. */
export const BOX_INTERVAL_DAYS: Record<Box, number> = { 1: 0, 2: 1, 3: 3, 4: 7, 5: 14 };

export function newId(): string {
  return crypto.randomUUID();
}

export function createCard(draft: CardDraft, now = Date.now()): Card {
  return { id: newId(), ...draft, box: 1, dueAt: now, reviews: 0, correct: 0 };
}

/**
 * Применяет ответ пользователя по системе Лейтнера:
 * «знаю» — карточка переходит в следующую коробку, «не знаю» — возвращается в первую.
 */
export function reviewCard(card: Card, knew: boolean, now = Date.now()): Card {
  const box = (knew ? Math.min(card.box + 1, 5) : 1) as Box;
  return {
    ...card,
    box,
    dueAt: now + BOX_INTERVAL_DAYS[box] * DAY,
    reviews: card.reviews + 1,
    correct: card.correct + (knew ? 1 : 0),
  };
}

/** Карточки, которые пора повторить: сначала из младших коробок. */
export function dueCards(deck: Deck, now = Date.now()): Card[] {
  return deck.cards
    .filter((c) => c.dueAt <= now)
    .sort((a, b) => a.box - b.box || a.dueAt - b.dueAt);
}

export interface DeckStats {
  total: number;
  due: number;
  learned: number;
  byBox: Record<Box, number>;
  accuracy: number | null;
}

export function deckStats(deck: Deck, now = Date.now()): DeckStats {
  const byBox: Record<Box, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let reviews = 0;
  let correct = 0;
  for (const c of deck.cards) {
    byBox[c.box] += 1;
    reviews += c.reviews;
    correct += c.correct;
  }
  return {
    total: deck.cards.length,
    due: dueCards(deck, now).length,
    learned: byBox[5],
    byBox,
    accuracy: reviews ? Math.round((correct / reviews) * 100) : null,
  };
}
