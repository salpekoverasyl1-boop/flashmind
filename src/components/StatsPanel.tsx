import { BOX_INTERVAL_DAYS, deckStats } from "@/lib/leitner";
import type { Box, Deck } from "@/lib/types";

const BOXES: Box[] = [1, 2, 3, 4, 5];

function intervalLabel(days: number): string {
  return days === 0 ? "каждый день" : `раз в ${days} дн.`;
}

/** Прогресс колоды: распределение карточек по коробкам Лейтнера и точность ответов. */
export function StatsPanel({ deck }: { deck: Deck }) {
  const stats = deckStats(deck);
  const max = Math.max(1, ...BOXES.map((b) => stats.byBox[b]));

  return (
    <div className="flex flex-col gap-8">
      <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Stat label="Всего карточек" value={stats.total} />
        <Stat label="К повтору сейчас" value={stats.due} />
        <Stat label="Выучено (коробка 5)" value={stats.learned} />
        <Stat label="Точность ответов" value={stats.accuracy === null ? "—" : `${stats.accuracy}%`} />
      </dl>

      <section aria-labelledby="boxes-title">
        <h3 id="boxes-title" className="mb-1 text-lg font-bold">
          Карточки по коробкам
        </h3>
        <p className="mb-4 text-sm text-graphite">
          Верный ответ переносит карточку в следующую коробку, ошибка — обратно в первую.
        </p>
        <div className="flex h-48 items-end gap-3" role="list">
          {BOXES.map((box) => {
            const n = stats.byBox[box];
            return (
              <div key={box} role="listitem" className="flex flex-1 flex-col items-center gap-2">
                <span className="text-sm font-bold">{n}</span>
                <div
                  className={`w-full rounded-t-sm ${box === 5 ? "bg-marker" : "bg-ink"}`}
                  style={{ height: `${(n / max) * 100}%`, minHeight: n ? 6 : 2, opacity: n ? 1 : 0.2 }}
                  aria-label={`Коробка ${box}: ${n} карт.`}
                />
                <span className="text-center text-xs text-graphite">
                  Коробка {box}
                  <br />
                  {intervalLabel(BOX_INTERVAL_DAYS[box])}
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="border-l-2 border-rule pl-3">
      <dt className="text-sm text-graphite">{label}</dt>
      <dd className="text-3xl font-black">{value}</dd>
    </div>
  );
}
