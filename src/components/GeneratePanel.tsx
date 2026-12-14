"use client";

import { useState, type FormEvent } from "react";
import { LIMITS, validateCardCount, validateSourceText } from "@/lib/validation";
import type { CardDraft, GenerateResponse } from "@/lib/types";
import { Button, FieldError, Notice, inputClass } from "./ui";

type Status =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "preview"; cards: CardDraft[]; source: "ai" | "local" };

/** Генерация карточек из конспекта: AI на сервере, предпросмотр, добавление в колоду. */
export function GeneratePanel({ onAccept }: { onAccept: (cards: CardDraft[]) => void }) {
  const [text, setText] = useState("");
  const [count, setCount] = useState("8");
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const textCheck = validateSourceText(text);
    if (!textCheck.ok) return setStatus({ kind: "error", message: textCheck.error });
    const countCheck = validateCardCount(count);
    if (!countCheck.ok) return setStatus({ kind: "error", message: countCheck.error });

    setStatus({ kind: "loading" });
    let res: Response;
    try {
      res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: textCheck.value, count: countCheck.value }),
      });
    } catch {
      return setStatus({ kind: "error", message: "Нет связи с сервером. Проверьте интернет и попробуйте ещё раз." });
    }
    // Сервер может вернуть не-JSON (например, страницу таймаута) — это ошибка сервера, а не сети.
    const data: (GenerateResponse & { error?: string }) | null = res.headers.get("content-type")?.includes("application/json")
      ? await res.json().catch(() => null)
      : null;
    if (!res.ok || !data || !Array.isArray(data.cards)) {
      return setStatus({ kind: "error", message: data?.error ?? `Сервер не смог составить карточки (код ${res.status}). Попробуйте ещё раз через минуту.` });
    }
    setStatus({ kind: "preview", cards: data.cards, source: data.source });
  }

  function removeFromPreview(index: number) {
    if (status.kind !== "preview") return;
    setStatus({ ...status, cards: status.cards.filter((_, i) => i !== index) });
  }

  function accept() {
    if (status.kind !== "preview" || status.cards.length === 0) return;
    onAccept(status.cards);
    setStatus({ kind: "idle" });
    setText("");
  }

  const loading = status.kind === "loading";

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3 rounded-lg bg-paper p-5 shadow-sm">
        <label htmlFor="source" className="text-lg font-bold">
          Конспект
        </label>
        <p className="-mt-2 text-sm text-graphite">
          Вставьте текст лекции или параграфа. AI составит по нему вопросы и ответы, а вы выберете, какие оставить.
        </p>
        <textarea
          id="source"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={9}
          className={inputClass}
          placeholder={"Митохондрия — органоид, который вырабатывает энергию клетки.\nРибосома — органоид, где синтезируется белок."}
          aria-describedby="generate-error source-count"
          aria-invalid={status.kind === "error"}
        />
        <p id="source-count" className="text-right text-xs text-graphite">
          {text.trim().length} / {LIMITS.sourceTextMax}
        </p>
        <div className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1 text-sm font-medium">
            Сколько карточек
            <input
              type="number"
              min={LIMITS.cardsMin}
              max={LIMITS.cardsMax}
              value={count}
              onChange={(e) => setCount(e.target.value)}
              className={`${inputClass} w-28`}
            />
          </label>
          <Button type="submit" disabled={loading}>
            {loading ? "Составляю карточки…" : "Сгенерировать"}
          </Button>
        </div>
        <FieldError id="generate-error" message={status.kind === "error" ? status.message : null} />
      </form>

      {status.kind === "preview" && (
        <section aria-labelledby="preview-title" className="flex flex-col gap-3">
          <h3 id="preview-title" className="text-lg font-bold">
            Предпросмотр: {status.cards.length} карт.
          </h3>
          {status.source === "local" && (
            <Notice>AI сейчас недоступен, поэтому карточки составлены простым локальным алгоритмом. Проверьте их перед добавлением.</Notice>
          )}
          <ul className="flex flex-col gap-2">
            {status.cards.map((card, i) => (
              <li key={i} className="flex items-start gap-4 rounded-md border border-ink/10 bg-paper p-4">
                <div className="grid flex-1 gap-1 sm:grid-cols-2 sm:gap-6">
                  <p className="font-medium">{card.front}</p>
                  <p className="text-graphite">{card.back}</p>
                </div>
                <Button variant="ghost" onClick={() => removeFromPreview(i)} aria-label={`Убрать «${card.front}»`}>
                  Убрать
                </Button>
              </li>
            ))}
          </ul>
          <div className="flex gap-2">
            <Button onClick={accept} disabled={status.cards.length === 0}>
              Добавить в колоду
            </Button>
            <Button variant="ghost" onClick={() => setStatus({ kind: "idle" })}>
              Отменить
            </Button>
          </div>
        </section>
      )}
    </div>
  );
}
