import { api } from "./client/api";
import { createRemoteStore } from "./client/remoteStore";
import { clearLocalDecks, loadDecks } from "./storage";
import type { Deck } from "./types";

/**
 * Загружает колоды из базы. Если в базе пусто, а в браузере остались колоды
 * из прошлой версии (localStorage), один раз переносит их на сервер.
 */
async function loadWithMigration(): Promise<Deck[]> {
  const decks = await api.listDecks();
  const legacy = loadDecks();
  if (decks.length > 0 || legacy.length === 0) return decks;
  const migrated: Deck[] = [];
  for (const deck of legacy) {
    migrated.push(
      await api.createDeck(
        deck.name,
        deck.cards.map(({ front, back }) => ({ front, back })),
      ),
    );
  }
  clearLocalDecks();
  return migrated;
}

/** Колоды пользователя (кеш данных из Neon). */
export const deckStore = createRemoteStore<Deck[]>([], loadWithMigration);
