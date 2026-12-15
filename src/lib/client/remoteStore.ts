/**
 * Клиентский кеш данных с сервера для useSyncExternalStore.
 * Загружает данные при первой подписке и уведомляет компоненты об изменениях.
 */
/** `loadedAt` — когда данные пришли с сервера (0 — ещё не приходили). Нужен как «сейчас» для расчётов в рендере. */
export type RemoteState<T> =
  | { status: "loading"; data: T; loadedAt: number }
  | { status: "ready"; data: T; loadedAt: number }
  | { status: "error"; data: T; loadedAt: number; error: string };

export interface RemoteStore<T> {
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => RemoteState<T>;
  getServerSnapshot: () => RemoteState<T>;
  /** Локально меняет данные (после успешного ответа сервера или оптимистично). */
  update: (change: (data: T) => T) => void;
  reload: () => Promise<void>;
}

export function createRemoteStore<T>(empty: T, load: () => Promise<T>): RemoteStore<T> {
  const initial: RemoteState<T> = { status: "loading", data: empty, loadedAt: 0 };
  let state: RemoteState<T> = initial;
  let started = false;
  const listeners = new Set<() => void>();
  const notify = () => listeners.forEach((l) => l());

  async function reload() {
    started = true;
    try {
      const data = await load();
      state = { status: "ready", data, loadedAt: Date.now() };
    } catch (error) {
      state = {
        status: "error",
        data: state.data,
        loadedAt: state.loadedAt,
        error: error instanceof Error ? error.message : "Не удалось загрузить данные.",
      };
    }
    notify();
  }

  return {
    subscribe(listener) {
      listeners.add(listener);
      if (!started) void reload();
      return () => listeners.delete(listener);
    },
    getSnapshot: () => state,
    getServerSnapshot: () => initial,
    update(change) {
      state = { ...state, data: change(state.data) };
      notify();
    },
    reload,
  };
}
