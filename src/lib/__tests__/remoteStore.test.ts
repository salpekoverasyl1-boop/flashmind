import { describe, expect, it } from "vitest";
import { createRemoteStore } from "../client/remoteStore";

describe("createRemoteStore", () => {
  it("loads on first subscribe and applies local updates", async () => {
    const store = createRemoteStore<number[]>([], async () => [1, 2]);
    expect(store.getSnapshot().status).toBe("loading");
    store.subscribe(() => {});
    await new Promise((r) => setTimeout(r, 0));
    expect(store.getSnapshot()).toEqual({ status: "ready", data: [1, 2] });
    store.update((d) => [...d, 3]);
    expect(store.getSnapshot().data).toEqual([1, 2, 3]);
  });

  it("keeps old data and reports an error when loading fails", async () => {
    let fail = false;
    const store = createRemoteStore<number[]>([], async () => {
      if (fail) throw new Error("Нет связи");
      return [1];
    });
    await store.reload();
    fail = true;
    await store.reload();
    expect(store.getSnapshot()).toEqual({ status: "error", data: [1], error: "Нет связи" });
  });

  it("ignores a slow response that was overtaken by a newer reload", async () => {
    const resolvers: ((v: number[]) => void)[] = [];
    const store = createRemoteStore<number[]>([], () => new Promise((r) => resolvers.push(r)));
    const first = store.reload();
    const second = store.reload();
    resolvers[1]([2]); // новый ответ пришёл раньше
    await second;
    resolvers[0]([1]); // старый ответ пришёл позже и не должен затереть новый
    await first;
    expect(store.getSnapshot().data).toEqual([2]);
  });
});

describe("createRemoteStore with local changes during load", () => {
  it("reloads when a local update happened while the request was in flight", async () => {
    let server = [1];
    const store = createRemoteStore<number[]>([], async () => {
      const snapshot = [...server];
      await new Promise((r) => setTimeout(r, 5));
      return snapshot;
    });
    const loading = store.reload();
    server = [1, 2]; // сервер уже сохранил новую запись
    store.update((d) => [...d, 2]); // и клиент добавил её локально
    await loading;
    expect(store.getSnapshot().data).toEqual([1, 2]);
  });
});
