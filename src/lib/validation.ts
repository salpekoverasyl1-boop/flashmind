import { z } from "zod";
import type { Box, CardDraft, CardInput, CardProgress, DeckFile, ValidationResult } from "./types";

export const LIMITS = {
  deckName: 60,
  cardSide: 300,
  sourceTextMin: 40,
  sourceTextMax: 8000,
  cardsMin: 1,
  cardsMax: 20,
  importFileBytes: 5_000_000,
} as const;

/** Проверяет название колоды: не пустое и не длиннее лимита. */
export function validateDeckName(raw: string): ValidationResult<string> {
  const name = raw.trim();
  if (!name) return { ok: false, error: "Введите название колоды." };
  if (name.length > LIMITS.deckName) {
    return {
      ok: false,
      error: `Название длиннее ${LIMITS.deckName} символов.`,
    };
  }
  return { ok: true, value: name };
}

/** Проверяет обе стороны карточки. */
export function validateCardDraft(front: string, back: string): ValidationResult<CardDraft> {
  const f = front.trim();
  const b = back.trim();
  if (!f && !b) return { ok: false, error: "Заполните вопрос и ответ." };
  if (!f) return { ok: false, error: "Заполните вопрос." };
  if (!b) return { ok: false, error: "Заполните ответ." };
  if (f.length > LIMITS.cardSide || b.length > LIMITS.cardSide) {
    return {
      ok: false,
      error: `Каждая сторона карточки — до ${LIMITS.cardSide} символов.`,
    };
  }
  return { ok: true, value: { front: f, back: b } };
}

/** Проверяет текст конспекта для генерации. */
export function validateSourceText(raw: string): ValidationResult<string> {
  const text = raw.trim();
  if (!text) return { ok: false, error: "Вставьте текст конспекта." };
  if (text.length < LIMITS.sourceTextMin) {
    return {
      ok: false,
      error: `Текст слишком короткий: нужно хотя бы ${LIMITS.sourceTextMin} символов.`,
    };
  }
  if (text.length > LIMITS.sourceTextMax) {
    return {
      ok: false,
      error: `Текст слишком длинный: максимум ${LIMITS.sourceTextMax} символов.`,
    };
  }
  return { ok: true, value: text };
}

/** Проверяет желаемое число карточек (приходит строкой из input). */
export function validateCardCount(raw: unknown): ValidationResult<number> {
  const n = typeof raw === "number" ? raw : Number(String(raw).trim());
  if (!Number.isInteger(n) || n < LIMITS.cardsMin || n > LIMITS.cardsMax) {
    return {
      ok: false,
      error: `Количество карточек — целое число от ${LIMITS.cardsMin} до ${LIMITS.cardsMax}.`,
    };
  }
  return { ok: true, value: n };
}

export const cardDraftSchema = z.object({
  front: z.string().trim().min(1).max(LIMITS.cardSide),
  back: z.string().trim().min(1).max(LIMITS.cardSide),
});

/** Формат файла экспорта/импорта колоды. */
export const deckFileSchema = z.object({
  app: z.literal("flashmind"),
  version: z.literal(1),
  name: z.string().trim().min(1).max(LIMITS.deckName),
  cards: z.array(cardDraftSchema).min(1),
});

/** Максимум карточек в одном запросе к API. */
export const MAX_CARDS_PER_REQUEST = 500;

/** Проверяет список карточек из тела запроса API. */
/** Проверяет необязательный прогресс карточки: коробка 1–5, неотрицательные счётчики. */
function parseProgress(raw: unknown): CardProgress | undefined | null {
  if (raw === undefined) return undefined;
  const p = (raw ?? {}) as Record<string, unknown>;
  const int = (v: unknown) => typeof v === "number" && Number.isInteger(v) && v >= 0;
  if (!int(p.box) || (p.box as number) < 1 || (p.box as number) > 5) return null;
  if (typeof p.dueAt !== "number" || !Number.isFinite(p.dueAt) || !int(p.reviews) || !int(p.correct)) return null;
  if ((p.correct as number) > (p.reviews as number)) return null;
  return { box: p.box as Box, dueAt: p.dueAt, reviews: p.reviews as number, correct: p.correct as number };
}

export function validateCardList(raw: unknown): ValidationResult<CardInput[]> {
  if (!Array.isArray(raw)) return { ok: false, error: "Поле cards должно быть массивом." };
  if (raw.length > MAX_CARDS_PER_REQUEST) {
    return {
      ok: false,
      error: `За один раз можно добавить не больше ${MAX_CARDS_PER_REQUEST} карточек.`,
    };
  }
  const cards: CardInput[] = [];
  for (const [i, item] of raw.entries()) {
    const { front, back, progress } = (item ?? {}) as { front?: unknown; back?: unknown; progress?: unknown };
    const check = validateCardDraft(typeof front === "string" ? front : "", typeof back === "string" ? back : "");
    if (!check.ok) return { ok: false, error: `Карточка ${i + 1}: ${check.error}` };
    const parsed = parseProgress(progress);
    if (parsed === null) return { ok: false, error: `Карточка ${i + 1}: неверный формат прогресса.` };
    cards.push(parsed ? { ...check.value, progress: parsed } : check.value);
  }
  return { ok: true, value: cards };
}

export const DAY_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/** Проверяет дату дня в формате YYYY-MM-DD (её присылает браузер). */
export function validateDayKey(raw: unknown): ValidationResult<string> {
  if (typeof raw !== "string" || !DAY_KEY_PATTERN.test(raw) || Number.isNaN(Date.parse(raw))) {
    return { ok: false, error: "Поле day должно быть датой в формате YYYY-MM-DD." };
  }
  return { ok: true, value: raw };
}

export const MAX_ANSWERS_PER_REQUEST = 10_000;

/** Проверяет число ответов, засчитываемых в активность. */
export function validateAnswerCount(raw: unknown): ValidationResult<number> {
  if (typeof raw !== "number" || !Number.isInteger(raw) || raw < 1 || raw > MAX_ANSWERS_PER_REQUEST) {
    return { ok: false, error: `Поле answers — целое число от 1 до ${MAX_ANSWERS_PER_REQUEST}.` };
  }
  return { ok: true, value: raw };
}

/** Проверяет число вопросов теста: от 1 до количества доступных карточек. */
export function validateQuizCount(raw: string, max: number): ValidationResult<number> {
  const n = Number(raw.trim());
  if (!raw.trim()) return { ok: false, error: "Укажите, сколько вопросов будет в тесте." };
  if (!Number.isInteger(n) || n < 1 || n > max) {
    return {
      ok: false,
      error: `Количество вопросов — целое число от 1 до ${max}.`,
    };
  }
  return { ok: true, value: n };
}

/** Проверяет размер импортируемого файла до чтения. */
export function validateImportFileSize(bytes: number): ValidationResult<number> {
  if (bytes > LIMITS.importFileBytes) {
    return {
      ok: false,
      error: "Файл больше 5 МБ — это не похоже на колоду FlashMind.",
    };
  }
  return { ok: true, value: bytes };
}

/** Разбирает и проверяет содержимое JSON-файла колоды. */
export function parseDeckFile(text: string): ValidationResult<DeckFile> {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { ok: false, error: "Файл не является корректным JSON." };
  }
  const parsed = deckFileSchema.safeParse(data);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const where = issue.path.length ? ` (поле «${issue.path.join(".")}»)` : "";
    return {
      ok: false,
      error: `Неверный формат колоды${where}. Ожидается файл, экспортированный из FlashMind.`,
    };
  }
  return { ok: true, value: parsed.data };
}
