import { LIMITS } from "./validation";
import type { CardDraft } from "./types";

/** Разделители «термин — определение», которые часто встречаются в конспектах. */
const DEFINITION_SEPARATOR = /\s+[—–-]\s+|:\s+/;

function clip(text: string): string {
  return text.length > LIMITS.cardSide ? `${text.slice(0, LIMITS.cardSide - 1)}…` : text;
}

/** Строки вида «Термин — определение» превращаются в карточки «Что такое термин?». */
function fromDefinitions(lines: string[]): CardDraft[] {
  const cards: CardDraft[] = [];
  for (const line of lines) {
    const match = line.split(DEFINITION_SEPARATOR);
    if (match.length < 2) continue;
    const term = match[0].replace(/^[\s•*\d.)-]+/, "").trim();
    const definition = line.slice(line.indexOf(match[1])).trim();
    if (term.length < 2 || term.length > 80 || definition.length < 3) continue;
    cards.push({ front: clip(`Что такое «${term}»?`), back: clip(definition) });
  }
  return cards;
}

/** Остальные предложения превращаются в карточки «закончите мысль». */
function fromSentences(text: string): CardDraft[] {
  const sentences = text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.split(/\s+/).length >= 6);
  return sentences.map((s) => {
    const words = s.split(/\s+/);
    const cut = Math.ceil(words.length / 2);
    return {
      front: clip(`Закончите мысль: «${words.slice(0, cut).join(" ")} …»`),
      back: clip(words.slice(cut).join(" ")),
    };
  });
}

/**
 * Локальная генерация карточек без AI. Используется как запасной вариант,
 * когда модель недоступна (нет ключа, лимит, сетевая ошибка).
 */
export function generateCardsLocally(text: string, count: number): CardDraft[] {
  const lines = text.split(/\n+/).map((l) => l.trim()).filter(Boolean);
  const definitions = fromDefinitions(lines);
  const seen = new Set(definitions.map((c) => c.back));
  const rest = fromSentences(text).filter((c) => !seen.has(c.back));
  return [...definitions, ...rest].slice(0, count);
}
