import { createCard, newId, reviewCard as applyReview } from "../leitner";
import type { Activity, Box, Card, CardDraft, Deck } from "../types";
import type { Db } from "./db";

/**
 * Все SQL-запросы приложения. Каждый запрос фильтрует по user_id,
 * поэтому пользователь видит и меняет только свои колоды.
 */

interface DeckRow {
  id: string;
  name: string;
  created_at: number;
}

interface CardRow {
  id: string;
  deck_id: string;
  front: string;
  back: string;
  box: number;
  due_at: number;
  reviews: number;
  correct: number;
}

const CARD_COLUMNS = "c.id, c.deck_id, c.front, c.back, c.box, c.due_at, c.reviews, c.correct";

function toCard(row: CardRow): Card {
  return {
    id: row.id,
    front: row.front,
    back: row.back,
    box: Number(row.box) as Box,
    dueAt: Number(row.due_at),
    reviews: Number(row.reviews),
    correct: Number(row.correct),
  };
}

export async function listDecks(db: Db, userId: string): Promise<Deck[]> {
  const decks = await db.query<DeckRow>("SELECT id, name, created_at FROM decks WHERE user_id = $1 ORDER BY created_at, id", [
    userId,
  ]);
  const cards = await db.query<CardRow>(
    `SELECT ${CARD_COLUMNS} FROM cards c JOIN decks d ON d.id = c.deck_id
     WHERE d.user_id = $1 ORDER BY c.position`,
    [userId],
  );
  return decks.map((d) => ({
    id: d.id,
    name: d.name,
    createdAt: Number(d.created_at),
    cards: cards.filter((c) => c.deck_id === d.id).map(toCard),
  }));
}

async function ownsDeck(db: Db, userId: string, deckId: string): Promise<boolean> {
  const rows = await db.query("SELECT 1 FROM decks WHERE id = $1 AND user_id = $2", [deckId, userId]);
  return rows.length > 0;
}

/** Вставляет карточки одним запросом через unnest, сохраняя порядок. */
async function insertCards(db: Db, deckId: string, cards: Card[]): Promise<void> {
  if (cards.length === 0) return;
  const [{ next }] = await db.query<{ next: number }>(
    "SELECT COALESCE(MAX(position), 0) + 1 AS next FROM cards WHERE deck_id = $1",
    [deckId],
  );
  await db.query(
    `INSERT INTO cards (id, deck_id, position, front, back, box, due_at, reviews, correct)
     SELECT id, $1, $2 + ord - 1, front, back, 1, due_at, 0, 0
     FROM unnest($3::uuid[], $4::text[], $5::text[], $6::float8[]) WITH ORDINALITY AS t(id, front, back, due_at, ord)`,
    [
      deckId,
      Number(next),
      cards.map((c) => c.id),
      cards.map((c) => c.front),
      cards.map((c) => c.back),
      cards.map((c) => c.dueAt),
    ],
  );
}

export async function createDeck(db: Db, userId: string, name: string, drafts: CardDraft[], now = Date.now()): Promise<Deck> {
  const deck: Deck = {
    id: newId(),
    name,
    createdAt: now,
    cards: drafts.map((d) => createCard(d, now)),
  };
  await db.query("INSERT INTO decks (id, user_id, name, created_at) VALUES ($1, $2, $3, $4)", [deck.id, userId, name, now]);
  await insertCards(db, deck.id, deck.cards);
  return deck;
}

export async function renameDeck(db: Db, userId: string, deckId: string, name: string): Promise<boolean> {
  const rows = await db.query("UPDATE decks SET name = $3 WHERE id = $1 AND user_id = $2 RETURNING id", [deckId, userId, name]);
  return rows.length > 0;
}

export async function deleteDeck(db: Db, userId: string, deckId: string): Promise<boolean> {
  const rows = await db.query("DELETE FROM decks WHERE id = $1 AND user_id = $2 RETURNING id", [deckId, userId]);
  return rows.length > 0;
}

export async function addCards(
  db: Db,
  userId: string,
  deckId: string,
  drafts: CardDraft[],
  now = Date.now(),
): Promise<Card[] | null> {
  if (!(await ownsDeck(db, userId, deckId))) return null;
  const cards = drafts.map((d) => createCard(d, now));
  await insertCards(db, deckId, cards);
  return cards;
}

export async function updateCard(db: Db, userId: string, deckId: string, cardId: string, draft: CardDraft): Promise<Card | null> {
  const rows = await db.query<CardRow>(
    `UPDATE cards c SET front = $4, back = $5 FROM decks d
     WHERE c.id = $1 AND c.deck_id = $2 AND d.id = c.deck_id AND d.user_id = $3
     RETURNING ${CARD_COLUMNS}`,
    [cardId, deckId, userId, draft.front, draft.back],
  );
  return rows[0] ? toCard(rows[0]) : null;
}

export async function deleteCard(db: Db, userId: string, deckId: string, cardId: string): Promise<boolean> {
  const rows = await db.query(
    `DELETE FROM cards c USING decks d
     WHERE c.id = $1 AND c.deck_id = $2 AND d.id = c.deck_id AND d.user_id = $3 RETURNING c.id`,
    [cardId, deckId, userId],
  );
  return rows.length > 0;
}

/** Применяет ответ по Лейтнеру и засчитывает его в активность дня. */
export async function reviewCard(
  db: Db,
  userId: string,
  deckId: string,
  cardId: string,
  knew: boolean,
  day: string,
  now = Date.now(),
): Promise<Card | null> {
  const rows = await db.query<CardRow>(
    `SELECT ${CARD_COLUMNS} FROM cards c JOIN decks d ON d.id = c.deck_id
     WHERE c.id = $1 AND c.deck_id = $2 AND d.user_id = $3`,
    [cardId, deckId, userId],
  );
  if (!rows[0]) return null;
  const card = applyReview(toCard(rows[0]), knew, now);
  await db.query("UPDATE cards SET box = $2, due_at = $3, reviews = $4, correct = $5 WHERE id = $1", [
    card.id,
    card.box,
    card.dueAt,
    card.reviews,
    card.correct,
  ]);
  await addActivity(db, userId, day, 1);
  return card;
}

export async function resetProgress(db: Db, userId: string, deckId: string, now = Date.now()): Promise<boolean> {
  if (!(await ownsDeck(db, userId, deckId))) return false;
  await db.query("UPDATE cards SET box = 1, due_at = $2, reviews = 0, correct = 0 WHERE deck_id = $1", [deckId, now]);
  return true;
}

export async function addActivity(db: Db, userId: string, day: string, answers: number): Promise<void> {
  await db.query(
    `INSERT INTO activity (user_id, day, answers) VALUES ($1, $2, $3)
     ON CONFLICT (user_id, day) DO UPDATE SET answers = activity.answers + EXCLUDED.answers`,
    [userId, day, answers],
  );
}

export async function getActivity(db: Db, userId: string): Promise<Activity> {
  const rows = await db.query<{ day: string; answers: number }>("SELECT day, answers FROM activity WHERE user_id = $1", [userId]);
  return Object.fromEntries(rows.map((r) => [r.day, Number(r.answers)]));
}
