import { describe, expect, it } from "vitest";
import { createCard, deckStats, dueCards, reviewCard } from "../leitner";
import type { Deck } from "../types";

const NOW = 1_700_000_000_000;
const DAY = 86_400_000;

describe("reviewCard", () => {
  it("moves a known card to the next box and schedules it later", () => {
    const card = reviewCard(createCard({ front: "Q", back: "A" }, NOW), true, NOW);
    expect(card.box).toBe(2);
    expect(card.dueAt).toBe(NOW + DAY);
    expect(card.correct).toBe(1);
  });
  it("sends a forgotten card back to box 1", () => {
    const card = {
      ...createCard({ front: "Q", back: "A" }, NOW),
      box: 4 as const,
    };
    const reviewed = reviewCard(card, false, NOW);
    expect(reviewed.box).toBe(1);
    expect(reviewed.dueAt).toBe(NOW);
    expect(reviewed.reviews).toBe(1);
  });
  it("never goes above box 5", () => {
    const card = {
      ...createCard({ front: "Q", back: "A" }, NOW),
      box: 5 as const,
    };
    expect(reviewCard(card, true, NOW).box).toBe(5);
  });
});

describe("dueCards and deckStats", () => {
  it("returns only due cards and counts accuracy", () => {
    const fresh = createCard({ front: "1", back: "1" }, NOW);
    const later = reviewCard(createCard({ front: "2", back: "2" }, NOW), true, NOW);
    const deck: Deck = {
      id: "d",
      name: "D",
      createdAt: NOW,
      cards: [fresh, later],
    };
    expect(dueCards(deck, NOW).map((c) => c.front)).toEqual(["1"]);
    const stats = deckStats(deck, NOW);
    expect(stats.total).toBe(2);
    expect(stats.due).toBe(1);
    expect(stats.accuracy).toBe(100);
  });
});
