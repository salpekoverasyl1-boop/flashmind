import { useSyncExternalStore } from "react";

/**
 * Текущее время, обновляемое раз в минуту. Через useSyncExternalStore,
 * чтобы рендер оставался чистым, а «сегодня» менялось после полуночи.
 * На сервере (пререндер) возвращает 0 — компоненты показывают загрузку.
 */
const MINUTE = 60_000;
let now = 0;
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;

function tick() {
  now = Date.now();
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!timer) timer = setInterval(tick, MINUTE);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && timer) {
      clearInterval(timer);
      timer = undefined;
    }
  };
}

function getSnapshot() {
  if (now === 0 || Date.now() - now >= MINUTE) now = Date.now();
  return now;
}

export function useNow(): number {
  return useSyncExternalStore(subscribe, getSnapshot, () => 0);
}
