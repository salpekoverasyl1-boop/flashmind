import type { Activity } from "./types";

const DAY = 24 * 60 * 60 * 1000;

export const DAY_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/** Ключ дня в локальном часовом поясе: «2026-12-15». */
export function dayKey(time: number): string {
  const d = new Date(time);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Добавляет ответы к сегодняшнему дню. */
export function recordAnswers(activity: Activity, count: number, now = Date.now()): Activity {
  const key = dayKey(now);
  return { ...activity, [key]: (activity[key] ?? 0) + count };
}

/**
 * Текущая серия: сколько дней подряд были ответы. Если сегодня ещё не занимались,
 * серия считается от вчерашнего дня — она не сгорает до конца дня.
 */
export function currentStreak(activity: Activity, now = Date.now()): number {
  let day = activity[dayKey(now)] ? now : now - DAY;
  let streak = 0;
  while (activity[dayKey(day)]) {
    streak += 1;
    day -= DAY;
  }
  return streak;
}

/** Самая длинная серия за всё время. */
export function bestStreak(activity: Activity): number {
  const days = Object.keys(activity)
    .filter((k) => activity[k] > 0)
    .sort();
  let best = 0;
  let run = 0;
  let prev: number | null = null;
  for (const k of days) {
    const t = new Date(`${k}T12:00:00`).getTime();
    run = prev !== null && Math.round((t - prev) / DAY) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = t;
  }
  return best;
}

/** Последние `n` дней (от старых к новым) с числом ответов — для календаря активности. */
export function lastDays(activity: Activity, n: number, now = Date.now()): { key: string; count: number }[] {
  return Array.from({ length: n }, (_, i) => {
    const key = dayKey(now - (n - 1 - i) * DAY);
    return { key, count: activity[key] ?? 0 };
  });
}
