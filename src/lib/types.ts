/** Коробка Лейтнера: 1 — новые/забытые, 5 — выученные. */
export type Box = 1 | 2 | 3 | 4 | 5;

export interface Card {
  id: string;
  front: string;
  back: string;
  box: Box;
  /** Время (ms), после которого карточку снова пора повторить. */
  dueAt: number;
  reviews: number;
  correct: number;
}

export interface Deck {
  id: string;
  name: string;
  createdAt: number;
  cards: Card[];
}

/** Пара «вопрос — ответ» до того, как она стала карточкой. */
export interface CardDraft {
  front: string;
  back: string;
}

/** Формат файла экспорта/импорта колоды (без прогресса изучения). */
export interface DeckFile {
  app: "flashmind";
  version: 1;
  name: string;
  cards: CardDraft[];
}

export interface DeckStats {
  total: number;
  due: number;
  learned: number;
  byBox: Record<Box, number>;
  accuracy: number | null;
}

/** Ответ /api/generate: карточки и кто их составил. */
export interface GenerateResponse {
  cards: CardDraft[];
  source: "ai" | "local";
}

/** Число ответов по дням: { "2026-12-15": 12 }. */
export type Activity = Record<string, number>;

export interface QuizQuestion {
  cardId: string;
  question: string;
  answer: string;
  options: string[];
}

/** Готовая колода из встроенной библиотеки. */
export interface LibraryDeck {
  slug: string;
  name: string;
  subject: string;
  description: string;
  cards: CardDraft[];
}

export type ValidationResult<T> = { ok: true; value: T } | { ok: false; error: string };
