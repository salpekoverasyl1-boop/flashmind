"use client";

import Link from "next/link";
import { useActivity, useDecks } from "@/hooks/useDecks";
import { bestStreak, currentStreak, dayKey, lastDays } from "@/lib/activity";
import { deckStats } from "@/lib/leitner";
import { LoadState } from "./LoadState";
import { Stat } from "./ui";

const WEEKS = 16;

function plural(n: number, forms: [string, string, string]): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return forms[0];
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return forms[1];
  return forms[2];
}

/** Сводка по всем колодам: серия, календарь активности, прогресс колод. */
export function ProgressOverview() {
  const { decks, status, error, reload, loadedAt } = useDecks();
  const activity = useActivity();

  if (status !== "ready" && decks.length === 0) {
    return <LoadState status={status === "error" ? "error" : "loading"} error={error} onRetry={reload} />;
  }

  // «Сейчас» = момент загрузки данных: рендер остаётся чистым и предсказуемым.
  const now = loadedAt;
  const streak = currentStreak(activity.data, now);
  const today = activity.data[dayKey(now)] ?? 0;
  const stats = decks.map((d) => ({ deck: d, ...deckStats(d, now) }));
  const totals = stats.reduce(
    (t, s) => ({
      cards: t.cards + s.total,
      learned: t.learned + s.learned,
      due: t.due + s.due,
    }),
    {
      cards: 0,
      learned: 0,
      due: 0,
    },
  );

  // Календарь: колонки — недели, строки — дни недели, последний столбец заканчивается сегодня.
  const days = lastDays(activity.data, WEEKS * 7, now);
  const max = Math.max(1, ...days.map((d) => d.count));
  const level = (n: number) => (n === 0 ? 0 : Math.ceil((n / max) * 4));
  const shades = ["bg-ink/[0.06]", "bg-ink/25", "bg-ink/45", "bg-ink/70", "bg-ink"];

  return (
    <div className="flex flex-col gap-12">
      <section aria-labelledby="streak-title" className="grid items-center gap-8 md:grid-cols-[auto_1fr]">
        <div className="index-card w-64 rotate-[-2deg] rounded-sm py-4 pr-6 pl-16 shadow-[0_12px_28px_-12px_rgba(27,42,74,0.35)]">
          <h2 id="streak-title" className="text-sm font-medium text-graphite">
            Серия
          </h2>
          <p className="mt-2 font-hand text-6xl leading-none">
            {streak} {plural(streak, ["день", "дня", "дней"])}
          </p>
          <p className="mt-3 text-sm text-graphite">Рекорд: {bestStreak(activity.data)}</p>
        </div>
        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Stat label="Ответов сегодня" value={today} />
          <Stat label="Всего карточек" value={totals.cards} />
          <Stat label="Выучено" value={totals.learned} />
          <Stat label="Ждут повтора" value={totals.due} />
        </dl>
      </section>

      <section aria-labelledby="calendar-title">
        <h2 id="calendar-title" className="mb-1 text-lg font-bold">
          Календарь занятий
        </h2>
        <p className="mb-4 text-sm text-graphite">Последние {WEEKS} недель. Чем темнее клетка, тем больше ответов в этот день.</p>
        <div className="overflow-x-auto pb-2">
          <div className="grid w-max grid-flow-col grid-rows-7 gap-1" role="img" aria-label={`Занятия за ${WEEKS} недель`}>
            {days.map((d) => (
              <div
                key={d.key}
                title={`${d.key}: ${d.count} отв.`}
                className={`size-3.5 rounded-[3px] ${shades[level(d.count)]}`}
              />
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="decks-title" className="flex flex-col gap-3">
        <h2 id="decks-title" className="text-lg font-bold">
          Колоды
        </h2>
        {stats.length === 0 && (
          <p className="text-graphite">
            Колод пока нет.{" "}
            <Link href="/notes" className="font-medium text-ink underline decoration-rule decoration-2 underline-offset-4">
              Начните с готового конспекта
            </Link>
            .
          </p>
        )}
        <ul className="flex flex-col gap-3">
          {stats.map((s) => {
            const learnedPct = s.total ? Math.round((s.learned / s.total) * 100) : 0;
            const startedPct = s.total ? Math.round(((s.total - s.byBox[1]) / s.total) * 100) : 0;
            return (
              <li key={s.deck.id}>
                <Link
                  href={`/decks?deck=${s.deck.id}&tab=stats`}
                  className="block rounded-md border border-ink/10 bg-paper p-4 hover:border-ink/40"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-bold">{s.deck.name}</span>
                    <span className="text-sm text-graphite">
                      выучено {learnedPct}%, к повтору {s.due}
                      {s.accuracy !== null && `, точность ${s.accuracy}%`}
                    </span>
                  </div>
                  <div className="relative mt-3 h-2 overflow-hidden rounded-full bg-rule/50" aria-hidden>
                    <div className="absolute inset-y-0 left-0 bg-ink/30" style={{ width: `${startedPct}%` }} />
                    <div className="absolute inset-y-0 left-0 bg-ink" style={{ width: `${learnedPct}%` }} />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
