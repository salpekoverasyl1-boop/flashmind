import { describe, expect, it } from "vitest";
import { parseDeckFile, validateCardCount, validateCardDraft, validateDeckName, validateSourceText } from "../validation";

describe("validateDeckName", () => {
  it("rejects empty and whitespace names", () => {
    expect(validateDeckName("")).toEqual({
      ok: false,
      error: "Введите название колоды.",
    });
    expect(validateDeckName("   ").ok).toBe(false);
  });
  it("trims valid names", () => {
    expect(validateDeckName("  Биология  ")).toEqual({
      ok: true,
      value: "Биология",
    });
  });
  it("rejects too long names", () => {
    expect(validateDeckName("a".repeat(61)).ok).toBe(false);
  });
});

describe("validateCardDraft", () => {
  it("reports which side is empty", () => {
    expect(validateCardDraft("", "ответ")).toEqual({
      ok: false,
      error: "Заполните вопрос.",
    });
    expect(validateCardDraft("вопрос", " ")).toEqual({
      ok: false,
      error: "Заполните ответ.",
    });
  });
  it("accepts filled cards", () => {
    expect(validateCardDraft(" Q ", " A ")).toEqual({
      ok: true,
      value: { front: "Q", back: "A" },
    });
  });
});

describe("validateSourceText", () => {
  it("requires minimum length", () => {
    expect(validateSourceText("коротко").ok).toBe(false);
    expect(validateSourceText("x".repeat(50)).ok).toBe(true);
  });
});

describe("validateCardCount", () => {
  it("accepts integers in range only", () => {
    expect(validateCardCount("5")).toEqual({ ok: true, value: 5 });
    expect(validateCardCount("0").ok).toBe(false);
    expect(validateCardCount("2.5").ok).toBe(false);
    expect(validateCardCount("abc").ok).toBe(false);
    expect(validateCardCount(21).ok).toBe(false);
  });
});

describe("parseDeckFile", () => {
  it("rejects invalid JSON", () => {
    expect(parseDeckFile("{oops")).toEqual({
      ok: false,
      error: "Файл не является корректным JSON.",
    });
  });
  it("rejects foreign JSON", () => {
    expect(parseDeckFile(JSON.stringify({ hello: "world" })).ok).toBe(false);
  });
  it("accepts a valid export", () => {
    const file = {
      app: "flashmind",
      version: 1,
      name: "Тест",
      cards: [{ front: "Q", back: "A" }],
    };
    expect(parseDeckFile(JSON.stringify(file)).ok).toBe(true);
  });
});

import { validateAnswerCount, validateCardList, validateDayKey, validateQuizCount } from "../validation";

describe("validateCardList", () => {
  it("validates every card and reports its number", () => {
    expect(validateCardList("nope").ok).toBe(false);
    expect(
      validateCardList([
        { front: "Q", back: "A" },
        { front: "", back: "A" },
      ]),
    ).toEqual({
      ok: false,
      error: "Карточка 2: Заполните вопрос.",
    });
  });
  it("keeps valid progress and rejects broken progress", () => {
    const progress = { box: 3, dueAt: 1, reviews: 4, correct: 2 };
    expect(validateCardList([{ front: "Q", back: "A", progress }])).toEqual({
      ok: true,
      value: [{ front: "Q", back: "A", progress }],
    });
    expect(validateCardList([{ front: "Q", back: "A", progress: { ...progress, box: 9 } }]).ok).toBe(false);
    expect(validateCardList([{ front: "Q", back: "A", progress: { ...progress, correct: 5 } }]).ok).toBe(false);
  });
  it("limits the batch size", () => {
    expect(validateCardList(Array.from({ length: 501 }, () => ({ front: "Q", back: "A" }))).ok).toBe(false);
  });
});

describe("validateQuizCount", () => {
  it("requires an integer between 1 and the deck size", () => {
    expect(validateQuizCount("", 10)).toEqual({ ok: false, error: "Укажите, сколько вопросов будет в тесте." });
    expect(validateQuizCount("11", 10).ok).toBe(false);
    expect(validateQuizCount("1.5", 10).ok).toBe(false);
    expect(validateQuizCount(" 4 ", 10)).toEqual({ ok: true, value: 4 });
  });
});

describe("validateDayKey / validateAnswerCount", () => {
  it("accepts only YYYY-MM-DD dates", () => {
    expect(validateDayKey("2026-12-15").ok).toBe(true);
    expect(validateDayKey("15.12.2026").ok).toBe(false);
    expect(validateDayKey(20261215).ok).toBe(false);
  });
  it("accepts positive integer answer counts", () => {
    expect(validateAnswerCount(150).ok).toBe(true);
    expect(validateAnswerCount(0).ok).toBe(false);
    expect(validateAnswerCount("5").ok).toBe(false);
  });
});
