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

export type ValidationResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: string };
