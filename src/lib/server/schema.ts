/**
 * Схема базы. Время хранится в миллисекундах (double precision),
 * чтобы драйвер возвращал числа, а не строки, как для bigint.
 */
export const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS decks (
    id uuid PRIMARY KEY,
    user_id text NOT NULL,
    name text NOT NULL,
    created_at double precision NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS decks_user_idx ON decks (user_id)`,
  `CREATE TABLE IF NOT EXISTS cards (
    id uuid PRIMARY KEY,
    deck_id uuid NOT NULL REFERENCES decks (id) ON DELETE CASCADE,
    position integer NOT NULL,
    front text NOT NULL,
    back text NOT NULL,
    box smallint NOT NULL DEFAULT 1 CHECK (box BETWEEN 1 AND 5),
    due_at double precision NOT NULL,
    reviews integer NOT NULL DEFAULT 0,
    correct integer NOT NULL DEFAULT 0
  )`,
  `CREATE INDEX IF NOT EXISTS cards_deck_idx ON cards (deck_id, position)`,
  `CREATE TABLE IF NOT EXISTS activity (
    user_id text NOT NULL,
    day text NOT NULL,
    answers integer NOT NULL DEFAULT 0,
    PRIMARY KEY (user_id, day)
  )`,
  `CREATE TABLE IF NOT EXISTS likes (
    user_id text PRIMARY KEY,
    created_at double precision NOT NULL
  )`,
];
