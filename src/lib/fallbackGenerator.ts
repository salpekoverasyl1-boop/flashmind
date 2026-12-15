import { LIMITS } from "./validation";
import type { CardDraft } from "./types";

/** Разделители «термин — определение», которые часто встречаются в конспектах. */
const DEFINITION_SEPARATOR = /\s+[—–-]\s+|:\s+/;

function clip(text: string): string {
  return text.length > LIMITS.cardSide ? `${text.slice(0, LIMITS.cardSide - 1)}…` : text;
}

/** Строку вида «Термин — определение» превращает в карточку «Что такое термин?». */
function fromDefinition(line: string): CardDraft | null {
  const separator = DEFINITION_SEPARATOR.exec(line);
  if (!separator) return null;
  const term = line
    .slice(0, separator.index)
    .replace(/^[\s•*\d.)-]+/, "")
    .trim();
  const definition = line.slice(separator.index + separator[0].length).trim();
  if (term.length < 2 || term.length > 80 || definition.length < 3) return null;
  return { front: clip(`Что такое «${term}»?`), back: clip(definition) };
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
  const definitions: CardDraft[] = [];
  const otherLines: string[] = [];
  for (const line of text
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean)) {
    const card = fromDefinition(line);
    if (card) definitions.push(card);
    else otherLines.push(line);
  }
  // Строки-определения не режем ещё раз на «закончите мысль», чтобы не было дублей.
  return [...definitions, ...fromSentences(otherLines.join(" "))].slice(0, count);
}
