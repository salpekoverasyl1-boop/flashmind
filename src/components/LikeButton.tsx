"use client";

import { useState, useSyncExternalStore } from "react";
import { api } from "@/lib/client/api";
import { likeStore } from "@/lib/likeStore";

/** Кнопка «Нравится» со счётчиком. Один лайк на браузер, повторное нажатие снимает его. */
export function LikeButton() {
  const state = useSyncExternalStore(likeStore.subscribe, likeStore.getSnapshot, likeStore.getServerSnapshot);
  const [pending, setPending] = useState(false);
  const { count, liked } = state.data;

  async function toggle() {
    setPending(true);
    const next = !liked;
    likeStore.update((s) => ({ count: s.count + (next ? 1 : -1), liked: next })); // сразу показываем результат
    try {
      const saved = await api.setLike(next);
      likeStore.update(() => saved);
    } catch {
      await likeStore.reload(); // не сохранилось — возвращаем данные сервера
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="inline-flex items-center gap-2">
      <button
        type="button"
        onClick={toggle}
        disabled={pending || state.status !== "ready"}
        aria-pressed={liked}
        className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-sm font-medium transition-colors disabled:opacity-60 ${
          liked ? "bg-margin text-paper hover:bg-margin/85" : "bg-paper/10 text-paper hover:bg-paper/20"
        }`}
      >
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          className="size-4"
          fill={liked ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.2 5.3 3.2 1.7-2 3.2-3.2 5.3-3.2 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z" />
        </svg>
        {liked ? "Вам нравится" : "Нравится"}
      </button>
      <span
        className="rounded-md bg-paper px-2.5 py-1.5 text-sm font-bold text-ink tabular-nums"
        aria-label={`Нравится: ${count}`}
      >
        {state.status === "ready" ? count : "…"}
      </span>
    </div>
  );
}
