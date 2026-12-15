import { describe, expect, it } from "vitest";
import { findDatabaseUrl } from "../server/db";

describe("findDatabaseUrl", () => {
  it("prefers DATABASE_URL, then POSTGRES_URL, then a prefixed variable", () => {
    expect(findDatabaseUrl({ DATABASE_URL: "a", POSTGRES_URL: "b" })).toBe("a");
    expect(findDatabaseUrl({ POSTGRES_URL: "b" })).toBe("b");
    expect(findDatabaseUrl({ STORAGE_DATABASE_URL: "c" })).toBe("c");
    expect(findDatabaseUrl({ NEON_POSTGRES_URL: "d" })).toBe("d");
    expect(findDatabaseUrl({ OTHER: "x" })).toBeUndefined();
  });
});
