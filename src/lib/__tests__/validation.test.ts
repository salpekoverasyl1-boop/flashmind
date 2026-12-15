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
