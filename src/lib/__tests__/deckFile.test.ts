import { describe, expect, it } from "vitest";
import { deckFileName, toDeckFile } from "../deckFile";
import { createCard } from "../leitner";
import { parseDeckFile } from "../validation";

describe("deck file round trip", () => {
  it("exports a deck that can be imported back", () => {
    const deck = {
      id: "1",
      name: "Химия 10 класс",
      createdAt: 0,
      cards: [createCard({ front: "H2O", back: "Вода" })],
    };
    const parsed = parseDeckFile(JSON.stringify(toDeckFile(deck)));
    expect(parsed).toEqual({
      ok: true,
      value: {
        app: "flashmind",
        version: 1,
        name: "Химия 10 класс",
        cards: [{ front: "H2O", back: "Вода" }],
      },
    });
  });
  it("builds a safe file name", () => {
    expect(deckFileName("Химия: 10 класс!")).toBe("химия-10-класс.flashmind.json");
    expect(deckFileName("???")).toBe("deck.flashmind.json");
  });
});
