"use client";

import { useId, useState, type FormEvent } from "react";
import { validateCardDraft, LIMITS } from "@/lib/validation";
import type { CardDraft } from "@/lib/types";
import { Button, FieldError, inputClass } from "./ui";

interface Props {
  initial?: CardDraft;
  submitLabel: string;
  onSubmit: (draft: CardDraft) => void;
  onCancel?: () => void;
}

/** Одна форма для добавления и редактирования карточки. */
export function CardForm({ initial, submitLabel, onSubmit, onCancel }: Props) {
  const id = useId();
  const [front, setFront] = useState(initial?.front ?? "");
  const [back, setBack] = useState(initial?.back ?? "");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const check = validateCardDraft(front, back);
    if (!check.ok) return setError(check.error);
    onSubmit(check.value);
    setError(null);
    if (!initial) {
      setFront("");
      setBack("");
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm font-medium">
          Вопрос
          <textarea
            value={front}
            onChange={(e) => setFront(e.target.value)}
            rows={2}
            maxLength={LIMITS.cardSide + 50}
            className={inputClass}
            placeholder="Что такое митохондрия?"
            aria-invalid={!!error && !front.trim()}
            aria-describedby={`${id}-error`}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium">
          Ответ
          <textarea
            value={back}
            onChange={(e) => setBack(e.target.value)}
            rows={2}
            maxLength={LIMITS.cardSide + 50}
            className={inputClass}
            placeholder="Органоид, который вырабатывает энергию клетки"
            aria-invalid={!!error && !back.trim()}
            aria-describedby={`${id}-error`}
          />
        </label>
      </div>
      <FieldError id={`${id}-error`} message={error} />
      <div className="flex gap-2">
        <Button type="submit">{submitLabel}</Button>
        {onCancel && (
          <Button variant="ghost" onClick={onCancel}>
            Отмена
          </Button>
        )}
      </div>
    </form>
  );
}
