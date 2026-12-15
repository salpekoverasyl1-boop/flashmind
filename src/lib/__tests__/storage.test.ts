import { beforeEach, describe, expect, it } from "vitest";
import { createCard } from "../leitner";
import { STORAGE_KEY, loadDecks, parseStoredDecks, saveDecks } from "../storage";

class MemoryStorage {
  private data = new Map<string, string>();
  getItem(k: string) {
    return this.data.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.data.set(k, v);
  }
}

beforeEach(() => {
  (globalThis as { window?: unknown }).window = {
    localStorage: new MemoryStorage(),
  };
});

const goodCard = createCard({ front: "Q", back: "A" }, 0);

describe("parseStoredDecks", () => {
  it("keeps valid decks and drops only the broken card", () => {
    const raw = JSON.stringify([
      {
        id: "d",
        name: "D",
        createdAt: 0,
        cards: [goodCard, { ...goodCard, box: 6 }],
      },
    ]);
    const { decks, damaged } = parseStoredDecks(raw);
    expect(damaged).toBe(true);
    expect(decks).toHaveLength(1);
    expect(decks[0].cards).toEqual([goodCard]);
  });
  it("reports invalid JSON as damaged", () => {
    expect(parseStoredDecks("{oops")).toEqual({ decks: [], damaged: true });
  });
});

describe("loadDecks / saveDecks", () => {
  it("round-trips decks through localStorage", () => {
    const decks = [{ id: "d", name: "D", createdAt: 0, cards: [goodCard] }];
    saveDecks(decks);
    expect(loadDecks()).toEqual(decks);
  });
  it("backs up damaged data instead of losing it", () => {
    const storage = (globalThis as unknown as { window: { localStorage: MemoryStorage } }).window.localStorage;
    storage.setItem(STORAGE_KEY, "not json");
    expect(loadDecks()).toEqual([]);
    expect(storage.getItem(`${STORAGE_KEY}.backup`)).toBe("not json");
  });
});
