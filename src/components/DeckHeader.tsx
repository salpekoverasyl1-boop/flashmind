"use client";

import { useState, type FormEvent } from "react";
import { useAsyncAction } from "@/hooks/useAsyncAction";
import { deckFileName, toDeckFile } from "@/lib/deckFile";
import { validateDeckName } from "@/lib/validation";
import type { Deck } from "@/lib/types";
import { Button, FieldError, inputClass } from "./ui";

interface Props {
  deck: Deck;
  onRename: (name: string) => Promise<void>;
  onDelete: () => Promise<void>;
  onResetProgress: () => Promise<void>;
}

function downloadDeck(deck: Deck) {
  const blob = new Blob([JSON.stringify(toDeckFile(deck), null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = deckFileName(deck.name);
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Освобождаем ссылку позже, чтобы браузер успел начать скачивание.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Заголовок колоды: переименование, экспорт, сброс прогресса, удаление с подтверждением. */
export function DeckHeader({ deck, onRename, onDelete, onResetProgress }: Props) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(deck.name);
  const [confirm, setConfirm] = useState<"delete" | "reset" | null>(null);
  const { run, pending, error, setError } = useAsyncAction();

  async function handleRename(e: FormEvent) {
    e.preventDefault();
    const check = validateDeckName(name);
    if (!check.ok) return setError(check.error);
    if (await run(() => onRename(check.value))) setEditing(false);
  }

  async function handleConfirm() {
    const ok = await run(confirm === "delete" ? onDelete : onResetProgress);
    if (ok) setConfirm(null);
  }

  return (
    <header className="flex flex-col gap-3">
      {editing ? (
        <form onSubmit={handleRename} noValidate className="flex flex-col gap-1">
          <div className="flex flex-wrap gap-2">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              aria-label="Название колоды"
              aria-invalid={!!error}
              aria-describedby="rename-error"
              className={`${inputClass} max-w-sm text-lg font-bold`}
              autoFocus
            />
            <Button type="submit" disabled={pending}>
              Сохранить
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                setEditing(false);
                setName(deck.name);
                setError(null);
              }}
            >
              Отмена
            </Button>
          </div>
        </form>
      ) : (
        <h2 className="text-4xl font-black tracking-tight break-words">{deck.name}</h2>
      )}

      {confirm ? (
        <div role="alertdialog" aria-label="Подтверждение" className="flex flex-wrap items-center gap-3 rounded-md bg-paper p-3">
          <span className="text-sm">
            {confirm === "delete"
              ? `Удалить колоду «${deck.name}» и все её карточки? Это нельзя отменить.`
              : "Сбросить прогресс? Все карточки вернутся в первую коробку."}
          </span>
          <Button variant="danger" disabled={pending} onClick={handleConfirm}>
            {confirm === "delete" ? "Удалить колоду" : "Сбросить прогресс"}
          </Button>
          <Button variant="ghost" onClick={() => setConfirm(null)}>
            Отмена
          </Button>
        </div>
      ) : (
        !editing && (
          <div className="flex flex-wrap gap-2">
            <Button variant="ghost" onClick={() => setEditing(true)}>
              Переименовать
            </Button>
            <Button variant="ghost" onClick={() => downloadDeck(deck)} disabled={deck.cards.length === 0}>
              Экспорт в JSON
            </Button>
            <Button variant="ghost" onClick={() => setConfirm("reset")} disabled={deck.cards.length === 0}>
              Сбросить прогресс
            </Button>
            <Button variant="danger" onClick={() => setConfirm("delete")}>
              Удалить колоду
            </Button>
          </div>
        )
      )}
      <FieldError id="rename-error" message={error} />
    </header>
  );
}
