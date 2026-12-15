/**
 * Клиентский кеш данных с сервера для useSyncExternalStore.
 * Загружает данные при первой подписке и уведомляет компоненты об изменениях.
 */
export type RemoteState<T> =
  | { status: "loading"; data: T }
  | { status: "ready"; data: T }
  | { status: "error"; data: T; error: string };

export interface RemoteStore<T> {
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => RemoteState<T>;
  getServerSnapshot: () => RemoteState<T>;
  /** Локально меняет данные (после успешного ответа сервера или оптимистично). */
  update: (change: (data: T) => T) => void;
  reload: () => Promise<void>;
}

export function createRemoteStore<T>(empty: T, load: () => Promise<T>): RemoteStore<T> {
  const initial: RemoteState<T> = { status: "loading", data: empty };
  let state: RemoteState<T> = initial;
  let started = false;
  let latestRequest = 0;
  let version = 0; // растёт при каждом локальном изменении
  const listeners = new Set<() => void>();
  const notify = () => listeners.forEach((l) => l());

  async function reload() {
    started = true;
    const request = ++latestRequest;
    const versionAtStart = version;
    try {
      const data = await load();
      if (request !== latestRequest) return; // пришёл ответ на устаревший запрос — есть более новый
      // Пока шёл запрос, данные поменялись локально (например, создана колода) —
      // ответ может их не содержать, поэтому загружаем заново.
      if (version !== versionAtStart) return reload();
      state = { status: "ready", data };
    } catch (error) {
      if (request !== latestRequest) return;
      state = {
        status: "error",
        data: state.data,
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
      version += 1;
      state = { ...state, data: change(state.data) };
      notify();
    },
    reload,
  };
}
