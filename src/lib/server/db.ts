import { SCHEMA } from "./schema";

/** Минимальный интерфейс базы: SQL-запрос с параметрами → строки. */
export interface Db {
  query<T = Record<string, unknown>>(text: string, params?: unknown[]): Promise<T[]>;
}

export class DbNotConfiguredError extends Error {
  constructor() {
    super("База данных не подключена: добавьте Neon в проект Vercel (переменная DATABASE_URL).");
  }
}

/**
 * Строка подключения. Интеграция Neon на Vercel кладёт её в DATABASE_URL или POSTGRES_URL,
 * а при выборе своего префикса — в <ПРЕФИКС>_DATABASE_URL / <ПРЕФИКС>_POSTGRES_URL.
 */
export function findDatabaseUrl(env: Record<string, string | undefined> = process.env): string | undefined {
  if (env.DATABASE_URL) return env.DATABASE_URL;
  if (env.POSTGRES_URL) return env.POSTGRES_URL;
  const key = Object.keys(env)
    .sort()
    .find((k) => /_(DATABASE_URL|POSTGRES_URL)$/.test(k) && env[k]);
  return key ? env[key] : undefined;
}

/**
 * Продакшн: Neon Postgres по DATABASE_URL (HTTP-драйвер, без пула соединений).
 * Локальная разработка без DATABASE_URL: встроенный Postgres PGlite в папке .pglite.
 */
async function connect(): Promise<Db> {
  const url = findDatabaseUrl();
  if (url) {
    const { neon } = await import("@neondatabase/serverless");
    const sql = neon(url);
    return {
      query: async (text, params = []) => (await sql.query(text, params)) as never[],
    };
  }
  if (process.env.VERCEL) throw new DbNotConfiguredError();
  const { PGlite } = await import("@electric-sql/pglite");
  const pg = new PGlite(process.env.PGLITE_DIR ?? "./.pglite");
  return {
    query: async (text, params = []) => (await pg.query(text, params)).rows as never[],
  };
}

export async function migrate(db: Db): Promise<void> {
  // Neon по HTTP выполняет одну команду за запрос, поэтому схема — массив команд.
  for (const statement of SCHEMA) await db.query(statement);
}

// Кешируем в globalThis, чтобы hot reload в dev не открывал базу повторно.
const globalForDb = globalThis as unknown as { flashmindDb?: Promise<Db> };

/** Ленивое подключение: не падает на этапе сборки, если DATABASE_URL ещё не задан. */
export function getDb(): Promise<Db> {
  if (!globalForDb.flashmindDb) {
    globalForDb.flashmindDb = connect().then(async (db) => {
      await migrate(db);
      return db;
    });
    globalForDb.flashmindDb.catch(() => {
      globalForDb.flashmindDb = undefined; // следующая попытка подключится заново
    });
  }
  return globalForDb.flashmindDb;
}
