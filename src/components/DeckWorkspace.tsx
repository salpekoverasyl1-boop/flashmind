"use client";

import { useState } from "react";
import type { DeckActions } from "@/hooks/useDecks";
import type { Deck } from "@/lib/types";
import { CardList } from "./CardList";
import { DeckHeader } from "./DeckHeader";
import { GeneratePanel } from "./GeneratePanel";
import { StatsPanel } from "./StatsPanel";
import { StudySession } from "./StudySession";

const TABS = [
  { id: "study", label: "Учить" },
  { id: "cards", label: "Карточки" },
  { id: "generate", label: "Из конспекта" },
  { id: "stats", label: "Прогресс" },
] as const;

export type TabId = (typeof TABS)[number]["id"];

export function isTabId(value: unknown): value is TabId {
  return TABS.some((t) => t.id === value);
}

interface Props {
  deck: Deck;
  actions: DeckActions;
  initialTab?: TabId;
  initialNote?: string;
}

/** Рабочая область выбранной колоды с вкладками. */
export function DeckWorkspace({ deck, actions, initialTab, initialNote }: Props) {
  const [tab, setTab] = useState<TabId>(initialTab ?? (deck.cards.length ? "study" : "generate"));

  return (
    <div className="flex flex-col gap-6">
      <DeckHeader
        key={deck.id}
        deck={deck}
        onRename={(name) => actions.renameDeck(deck.id, name)}
        onDelete={() => actions.deleteDeck(deck.id)}
        onResetProgress={() => actions.resetProgress(deck.id)}
      />

      <div role="tablist" aria-label="Разделы колоды" className="flex gap-1 overflow-x-auto border-b border-ink/15">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls={`panel-${t.id}`}
            onClick={() => setTab(t.id)}
            className={`-mb-px border-b-[3px] px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-colors ${
              tab === t.id ? "border-margin text-ink" : "border-transparent text-graphite hover:text-ink"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {tab === "study" && (
          <StudySession key={deck.id} deck={deck} onAnswer={(id, knew) => actions.answerCard(deck.id, id, knew)} />
        )}
        {tab === "cards" && (
          <CardList
            cards={deck.cards}
            onAdd={(draft) => actions.addCards(deck.id, [draft])}
            onEdit={(id, draft) => actions.editCard(deck.id, id, draft)}
            onDelete={(id) => actions.deleteCard(deck.id, id)}
          />
        )}
        {tab === "generate" && (
          <GeneratePanel
            initialNote={initialNote}
            onAccept={async (cards) => {
              await actions.addCards(deck.id, cards);
              setTab("cards");
            }}
          />
        )}
        {tab === "stats" && <StatsPanel deck={deck} />}
      </div>
    </div>
  );
}
