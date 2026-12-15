/** Имя cookie с анонимным идентификатором браузера. */
export const USER_COOKIE = "fm_uid";
export const USER_COOKIE_MAX_AGE = 60 * 60 * 24 * 400; // ~13 месяцев — максимум для браузеров

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID.test(value);
}
