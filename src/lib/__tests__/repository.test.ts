import { PGlite } from "@electric-sql/pglite";
import { beforeEach, describe, expect, it } from "vitest";
import { migrate, type Db } from "../server/db";
import * as repo from "../server/repository";

let db: Db;

beforeEach(async () => {
  const pg = new PGlite(); // в памяти, своя база на каждый тест
  db = {
    query: async (text, params = []) => (await pg.query(text, params)).rows as never[],
  };
  await migrate(db);
});

const DAY = "2026-12-15";

describe("repository", () => {
  it("creates decks with ordered cards and lists them per user", async () => {
    await repo.createDeck(db, "alice", "Химия", [
      { front: "H2O", back: "Вода" },
      { front: "NaCl", back: "Соль" },
    ]);
    await repo.createDeck(db, "bob", "Чужая", []);
    const decks = await repo.listDecks(db, "alice");
    expect(decks).toHaveLength(1);
    expect(decks[0].cards.map((c) => c.front)).toEqual(["H2O", "NaCl"]);
  });

  it("does not let one user change another user's deck", async () => {
    const deck = await repo.createDeck(db, "alice", "Химия", [{ front: "Q", back: "A" }]);
    expect(await repo.renameDeck(db, "bob", deck.id, "Взлом")).toBe(false);
    expect(await repo.deleteDeck(db, "bob", deck.id)).toBe(false);
    expect(await repo.addCards(db, "bob", deck.id, [{ front: "x", back: "y" }])).toBeNull();
    expect(
      await repo.updateCard(db, "bob", deck.id, deck.cards[0].id, {
        front: "x",
        back: "y",
      }),
    ).toBeNull();
    expect(await repo.reviewCard(db, "bob", deck.id, deck.cards[0].id, true, DAY)).toBeNull();
    expect((await repo.listDecks(db, "alice"))[0].name).toBe("Химия");
  });

  it("appends cards after existing ones and edits/deletes them", async () => {
    const deck = await repo.createDeck(db, "alice", "D", [{ front: "1", back: "1" }]);
    const added = await repo.addCards(db, "alice", deck.id, [{ front: "2", back: "2" }]);
    await repo.updateCard(db, "alice", deck.id, deck.cards[0].id, {
      front: "1!",
      back: "1!",
    });
    await repo.deleteCard(db, "alice", deck.id, added![0].id);
    const [saved] = await repo.listDecks(db, "alice");
    expect(saved.cards.map((c) => c.front)).toEqual(["1!"]);
  });

  it("reviews a card, records activity and resets progress", async () => {
    const deck = await repo.createDeck(db, "alice", "D", [{ front: "Q", back: "A" }]);
    const reviewed = await repo.reviewCard(db, "alice", deck.id, deck.cards[0].id, true, DAY);
    expect(reviewed?.box).toBe(2);
    await repo.addActivity(db, "alice", DAY, 3);
    expect(await repo.getActivity(db, "alice")).toEqual({ [DAY]: 4 });
    await repo.resetProgress(db, "alice", deck.id);
    expect((await repo.listDecks(db, "alice"))[0].cards[0].box).toBe(1);
  });

  it("cascades card deletion with the deck", async () => {
    const deck = await repo.createDeck(db, "alice", "D", [{ front: "Q", back: "A" }]);
    await repo.deleteDeck(db, "alice", deck.id);
    expect(await db.query("SELECT * FROM cards")).toHaveLength(0);
  });
});

describe("repository extras", () => {
  it("keeps migrated progress and appends cards in order", async () => {
    const progress = { box: 4 as const, dueAt: 123, reviews: 5, correct: 4 };
    const deck = await repo.createDeck(db, "alice", "Старая", [{ front: "Q", back: "A", progress }]);
    await repo.addCards(db, "alice", deck.id, [{ front: "Q2", back: "A2" }]);
    const [saved] = await repo.listDecks(db, "alice");
    expect(saved.cards[0]).toMatchObject({ front: "Q", box: 4, dueAt: 123, reviews: 5, correct: 4 });
    expect(saved.cards.map((c) => c.front)).toEqual(["Q", "Q2"]);
  });

  it("creates an empty deck too", async () => {
    await repo.createDeck(db, "alice", "Пустая", []);
    expect((await repo.listDecks(db, "alice"))[0].cards).toEqual([]);
  });

  it("does not lose concurrent reviews of the same card", async () => {
    const deck = await repo.createDeck(db, "alice", "D", [{ front: "Q", back: "A" }]);
    const id = deck.cards[0].id;
    await Promise.all([
      repo.reviewCard(db, "alice", deck.id, id, true, DAY),
      repo.reviewCard(db, "alice", deck.id, id, true, DAY),
    ]);
    const [saved] = await repo.listDecks(db, "alice");
    expect(saved.cards[0].reviews).toBe(2);
    expect(await repo.getActivity(db, "alice")).toEqual({ [DAY]: 2 });
  });
});

describe("likes", () => {
  it("counts one like per user and lets a user take it back", async () => {
    expect(await repo.getLikes(db, "alice")).toEqual({ count: 0, liked: false });
    await repo.setLike(db, "alice", true);
    await repo.setLike(db, "alice", true); // повторный лайк не считается
    expect(await repo.setLike(db, "bob", true)).toEqual({ count: 2, liked: true });
    expect(await repo.setLike(db, "alice", false)).toEqual({ count: 1, liked: false });
  });
});
