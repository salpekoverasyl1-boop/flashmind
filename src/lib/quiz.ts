import type { Card, QuizQuestion } from "./types";

export const QUIZ_OPTIONS = 4;

/** Перемешивание Фишера — Йетса. `random` можно подменить в тестах. */
export function shuffle<T>(items: T[], random = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** Сколько вопросов можно составить: нужны карточки с разными ответами для вариантов. */
export function quizCapacity(cards: Card[]): number {
  const distinctBacks = new Set(cards.map((c) => c.back.trim().toLowerCase()));
  return distinctBacks.size >= QUIZ_OPTIONS ? cards.length : 0;
}

/**
 * Составляет тест: для каждой карточки правильный ответ + 3 неверных
 * ответа из других карточек той же колоды, в случайном порядке.
 */
export function buildQuiz(cards: Card[], count: number, random = Math.random): QuizQuestion[] {
  if (quizCapacity(cards) === 0) return [];
  return shuffle(cards, random)
    .slice(0, count)
    .map((card) => {
      const seen = new Set([card.back.trim().toLowerCase()]);
      const distractors: string[] = [];
      for (const other of shuffle(cards, random)) {
        const key = other.back.trim().toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        distractors.push(other.back);
        if (distractors.length === QUIZ_OPTIONS - 1) break;
      }
      return {
        cardId: card.id,
        question: card.front,
        answer: card.back,
        options: shuffle([card.back, ...distractors], random),
      };
    });
}
