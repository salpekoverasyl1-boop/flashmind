/**
 * Простой ограничитель частоты запросов «скользящее окно» в памяти.
 * Защищает AI-роут от случайного спама и лишних расходов. На Vercel память
 * живёт в пределах одного инстанса функции — для MVP этого достаточно.
 */
export function createRateLimiter(limit: number, windowMs: number) {
  const hits = new Map<string, number[]>();

  return function isAllowed(key: string, now = Date.now()): boolean {
    const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
    if (recent.length >= limit) {
      hits.set(key, recent);
      return false;
    }
    recent.push(now);
    hits.set(key, recent);
    if (hits.size > 10_000) hits.clear(); // не даём карте расти бесконечно
    return true;
  };
}
