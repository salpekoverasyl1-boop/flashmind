"use client";

import { useState } from "react";
import { useAsyncAction } from "@/hooks/useAsyncAction";
import type { Card, CardDraft } from "@/lib/types";
import { CardForm } from "./CardForm";
import { Button, FieldError } from "./ui";

interface Props {
  cards: Card[];
  onAdd: (draft: CardDraft) => Promise<void>;
  onEdit: (cardId: string, draft: CardDraft) => Promise<void>;
  onDelete: (cardId: string) => Promise<void>;
}

/** Список карточек колоды с поиском, добавлением, правкой и удалением. */
export function CardList({ cards, onAdd, onEdit, onDelete }: Props) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const remove = useAsyncAction();

  const q = query.trim().toLowerCase();
  const visible = q ? cards.filter((c) => c.front.toLowerCase().includes(q) || c.back.toLowerCase().includes(q)) : cards;

  return (
    <div className="flex flex-col gap-8">
      <section aria-labelledby="add-card-title" className="rounded-lg bg-paper p-5 shadow-sm">
        <h3 id="add-card-title" className="mb-3 text-lg font-bold">
          Добавить карточку
        </h3>
        <CardForm submitLabel="Добавить" onSubmit={onAdd} />
      </section>

      <section aria-labelledby="cards-title" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h3 id="cards-title" className="text-lg font-bold">
            Карточки <span className="font-normal text-graphite">({cards.length})</span>
          </h3>
          {cards.length > 0 && (
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск по карточкам"
              aria-label="Поиск по карточкам"
              className="w-56 rounded-md border border-ink/20 bg-paper px-3 py-1.5 text-sm focus:border-ink focus:outline-none"
            />
          )}
        </div>

        {cards.length === 0 && (
          <p className="text-graphite">В колоде пока пусто. Добавьте карточку выше или сгенерируйте их из конспекта.</p>
        )}
        {cards.length > 0 && visible.length === 0 && <p className="text-graphite">Ничего не нашлось по запросу «{query}».</p>}

        <FieldError id="delete-card-error" message={remove.error} />
        <ul className="flex flex-col gap-2">
          {visible.map((card) => (
            <li key={card.id} className="rounded-md border border-ink/10 bg-paper p-4">
              {editingId === card.id ? (
                <CardForm
                  initial={card}
                  submitLabel="Сохранить"
                  onSubmit={async (draft) => {
                    await onEdit(card.id, draft);
                    setEditingId(null);
                  }}
                  onCancel={() => setEditingId(null)}
                />
              ) : (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                  <div className="grid flex-1 gap-1 sm:grid-cols-2 sm:gap-6">
                    <p className="font-medium">{card.front}</p>
                    <p className="text-graphite">{card.back}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="text-xs text-graphite" title="Коробка Лейтнера">
                      коробка {card.box}
                    </span>
                    <Button variant="ghost" onClick={() => setEditingId(card.id)}>
                      Изменить
                    </Button>
                    <Button
                      variant="danger"
                      disabled={remove.pending}
                      onClick={() => remove.run(() => onDelete(card.id))}
                      aria-label={`Удалить карточку «${card.front}»`}
                    >
                      Удалить
                    </Button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
