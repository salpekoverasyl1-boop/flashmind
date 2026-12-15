import { api } from "./client/api";
import { createRemoteStore } from "./client/remoteStore";
import { loadDecks, saveDecks } from "./storage";
import type { CardInput, Deck } from "./types";
import { MAX_CARDS_PER_REQUEST } from "./validation";

/** Создаёт колоду на сервере; большие колоды отправляются частями по лимиту API. */
export async function createDeckChunked(name: string, cards: CardInput[]): Promise<Deck> {
  const deck = await api.createDeck(name, cards.slice(0, MAX_CARDS_PER_REQUEST));
  for (let i = MAX_CARDS_PER_REQUEST; i < cards.length; i += MAX_CARDS_PER_REQUEST) {
    deck.cards.push(...(await api.addCards(deck.id, cards.slice(i, i + MAX_CARDS_PER_REQUEST))));
  }
  return deck;
}

/**
 * Загружает колоды из базы и переносит туда колоды, оставшиеся в localStorage
 * от прошлой версии, вместе с прогрессом. Каждая перенесённая колода сразу
 * удаляется из localStorage, поэтому при сбое перенос продолжится со следующей.
 */
async function loadWithMigration(): Promise<Deck[]> {
  const decks = await api.listDecks();
  let legacy = loadDecks();
  while (legacy.length > 0) {
    const [old, ...rest] = legacy;
    const cards: CardInput[] = old.cards.map(({ front, back, box, dueAt, reviews, correct }) => ({
      front,
      back,
      progress: { box, dueAt, reviews, correct },
    }));
    decks.push(await createDeckChunked(old.name, cards));
    saveDecks(rest);
    legacy = rest;
  }
  return decks;
}

/** Колоды пользователя (кеш данных из Neon). */
export const deckStore = createRemoteStore<Deck[]>([], loadWithMigration);
