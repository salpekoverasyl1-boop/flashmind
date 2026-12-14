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
    expect(generateCardsLocally("Сила тока: ток", 1)[0]).toEqual({ front: "Что такое «Сила тока»?", back: "ток" });
  });
});
