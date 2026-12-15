import { describe, expect, it } from "vitest";
import { createCard } from "../leitner";
import { buildQuiz, quizCapacity, shuffle } from "../quiz";

const cards = ["A", "B", "C", "D", "E"].map((x) => createCard({ front: `Q${x}`, back: x }, 0));

describe("quiz", () => {
  it("needs at least 4 distinct answers", () => {
    expect(quizCapacity(cards.slice(0, 3))).toBe(0);
    expect(quizCapacity(cards)).toBe(5);
    expect(buildQuiz(cards.slice(0, 3), 3)).toEqual([]);
  });
  it("builds questions with the right answer among 4 unique options", () => {
    const quiz = buildQuiz(cards, 3);
    expect(quiz).toHaveLength(3);
    for (const q of quiz) {
      expect(q.options).toHaveLength(4);
      expect(new Set(q.options).size).toBe(4);
      expect(q.options).toContain(q.answer);
      expect(q.question).toBe(`Q${q.answer}`);
    }
  });
  it("shuffle keeps all items", () => {
    expect(shuffle([1, 2, 3, 4]).sort()).toEqual([1, 2, 3, 4]);
  });
});
