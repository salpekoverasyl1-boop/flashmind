"use client";

import { useState, type FormEvent } from "react";
import { useAsyncAction } from "@/hooks/useAsyncAction";
import { deckStats } from "@/lib/leitner";
import { validateDeckName } from "@/lib/validation";
import type { CardDraft, Deck } from "@/lib/types";
import { Button, FieldError, inputClass } from "./ui";
import { ImportDeck } from "./ImportDeck";

interface Props {
  decks: Deck[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onCreate: (name: string) => Promise<void>;
  onImport: (name: string, cards: CardDraft[]) => Promise<void>;
}

/** Список колод в виде разделителей картотеки + форма новой колоды. */
export function DeckSidebar({ decks, selectedId, onSelect, onCreate, onImport }: Props) {
  const [name, setName] = useState("");
  const { run, pending, error, setError } = useAsyncAction();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const check = validateDeckName(name);
    if (!check.ok) return setError(check.error);
    if (await run(() => onCreate(check.value))) setName("");
  }

  return (
    <aside className="flex flex-col gap-6">
      <h1 className="text-2xl font-black tracking-tight">Мои колоды</h1>

      <nav aria-label="Колоды">
        {decks.length === 0 ? (
          <p className="text-sm text-graphite">Колод пока нет. Создайте первую ниже.</p>
        ) : (
          <ul className="flex flex-col gap-1.5">
            {decks.map((deck) => {
              const stats = deckStats(deck);
              const active = deck.id === selectedId;
              return (
                <li key={deck.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(deck.id)}
                    aria-current={active ? "true" : undefined}
                    className={`flex w-full items-baseline justify-between gap-3 rounded-r-md border-l-4 px-3 py-2 text-left transition-colors ${
                      active ? "border-margin bg-paper shadow-sm" : "border-transparent hover:bg-paper/60"
                    }`}
                  >
                    <span className="truncate font-medium">{deck.name}</span>
                    <span className="shrink-0 text-xs text-graphite">
                      {stats.due > 0 ? `${stats.due} к повтору` : `${stats.total} карт.`}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </nav>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-2">
        <label htmlFor="new-deck" className="text-sm font-medium">
          Новая колода
        </label>
        <div className="flex gap-2">
          <input
            id="new-deck"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Например, Анатомия"
            className={inputClass}
            aria-invalid={!!error}
            aria-describedby="new-deck-error"
          />
          <Button type="submit" disabled={pending}>
            Создать
          </Button>
        </div>
        <FieldError id="new-deck-error" message={error} />
      </form>

      <ImportDeck onImport={onImport} />
    </aside>
  );
}
