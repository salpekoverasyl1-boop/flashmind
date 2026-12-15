import { cookies } from "next/headers";
import { DbNotConfiguredError, getDb, type Db } from "./db";
import { USER_COOKIE, isUuid } from "./user";

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export const badRequest = (message: string) => new HttpError(400, message);
export const notFound = (what = "Колода или карточка") => new HttpError(404, `${what} не найдена.`);

/** Читает JSON-тело запроса с ограничением размера. */
export async function readJson(request: Request, maxBytes = 200_000): Promise<Record<string, unknown>> {
  const raw = await request.text();
  if (raw.length > maxBytes) throw badRequest("Запрос слишком большой.");
  try {
    const data: unknown = JSON.parse(raw);
    if (typeof data !== "object" || data === null || Array.isArray(data)) throw new Error();
    return data as Record<string, unknown>;
  } catch {
    throw badRequest("Тело запроса должно быть JSON-объектом.");
  }
}

export function requireUuid(value: string): string {
  if (!isUuid(value)) throw notFound();
  return value;
}

/**
 * Обёртка для обработчиков API: даёт базу и id пользователя,
 * превращает ошибки в JSON-ответы с понятным текстом.
 */
export async function withUser(handler: (ctx: { db: Db; userId: string }) => Promise<unknown>): Promise<Response> {
  try {
    const userId = (await cookies()).get(USER_COOKIE)?.value;
    if (!isUuid(userId)) throw new HttpError(401, "Не найден идентификатор браузера. Обновите страницу.");
    const db = await getDb();
    const result = await handler({ db, userId });
    return result === undefined ? new Response(null, { status: 204 }) : Response.json(result);
  } catch (error) {
    if (error instanceof HttpError) return Response.json({ error: error.message }, { status: error.status });
    if (error instanceof DbNotConfiguredError) return Response.json({ error: error.message }, { status: 503 });
    console.error("API error:", error);
    return Response.json({ error: "Ошибка сервера. Попробуйте ещё раз." }, { status: 500 });
  }
}
