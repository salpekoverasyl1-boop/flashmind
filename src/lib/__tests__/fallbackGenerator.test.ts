import { describe, expect, it } from "vitest";
import { generateCardsLocally } from "../fallbackGenerator";

describe("generateCardsLocally", () => {
  it("turns definitions into question cards", () => {
    const text = "Митохондрия — органоид, который вырабатывает энергию клетки.\nРибосома: синтезирует белок.";
    const cards = generateCardsLocally(text, 5);
    expect(cards[0]).toEqual({
      front: "Что такое «Митохондрия»?",
      back: "органоид, который вырабатывает энергию клетки.",
    });
    expect(cards[1].front).toBe("Что такое «Рибосома»?");
  });
  it("respects the requested count", () => {
    const text = Array.from({ length: 10 }, (_, i) => `Термин${i} — определение номер ${i}`).join("\n");
    expect(generateCardsLocally(text, 3)).toHaveLength(3);
  });
  it("uses sentences when there are no definitions", () => {
    const text = "Фотосинтез происходит в хлоропластах растительных клеток на свету.";
    const cards = generateCardsLocally(text, 2);
    expect(cards).toHaveLength(1);
    expect(cards[0].front.startsWith("Закончите мысль")).toBe(true);
  });
});

describe("generateCardsLocally duplicates", () => {
  it("does not create sentence cards from definition lines", () => {
    const text = "Митохондрия — органоид, который вырабатывает энергию клетки.\nЯдро — хранит генетическую информацию клетки.";
    expect(generateCardsLocally(text, 10)).toHaveLength(2);
  });
});

describe("generateCardsLocally separators", () => {
  it("splits at the separator, not at the first matching substring", () => {
    expect(generateCardsLocally("Сила тока: ток", 1)[0]).toEqual({
      front: "Что такое «Сила тока»?",
      back: "ток",
    });
  });
});

import { NOTES } from "../notes";

describe("ready-made notes", () => {
  it.each(NOTES.map((n) => [n.title, n] as const))("«%s» turns into definition cards", (_title, note) => {
    const lines = note.text.split("\n").filter((l) => l.trim());
    const cards = generateCardsLocally(note.text, 20);
    expect(cards).toHaveLength(lines.length);
    expect(cards.every((c) => c.front.startsWith("Что такое"))).toBe(true);
  });
  it("has unique slugs", () => {
    expect(new Set(NOTES.map((n) => n.slug)).size).toBe(NOTES.length);
  });
});
