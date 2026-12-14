"use client";

import { useState } from "react";
import { DeckSidebar } from "@/components/DeckSidebar";
import { DeckWorkspace } from "@/components/DeckWorkspace";
import { useDecks } from "@/hooks/useDecks";

export default function Home() {
  const actions = useDecks();
  const { decks } = actions;
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Если выбранная колода удалена или ещё не выбрана — берём первую.
  const selected = decks.find((d) => d.id === selectedId) ?? decks[0] ?? null;

  return (
    <div className="mx-auto grid min-h-screen max-w-6xl gap-8 px-5 py-8 md:gap-10 md:grid-cols-[17rem_1fr] md:px-8 md:py-12">
      <DeckSidebar
        decks={decks}
        selectedId={selected?.id ?? null}
        onSelect={setSelectedId}
        onCreate={(name) => setSelectedId(actions.createDeck(name))}
        onImport={(name, cards) => setSelectedId(actions.createDeck(name, cards))}
      />
      <main>
        {selected ? (
          <DeckWorkspace key={selected.id} deck={selected} actions={actions} />
        ) : (
          <EmptyState />
        )}
      </main>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col gap-6">
      <div className="index-card max-w-xl rotate-[-1.5deg] rounded-sm py-4 pr-6 pl-16 shadow-[0_12px_28px_-12px_rgba(27,42,74,0.35)]">
        <p className="text-sm font-medium text-graphite">Вопрос</p>
        <p className="mt-3 font-hand text-[2rem] leading-8">Как выучить конспект за вечер и не забыть его через неделю?</p>
      </div>
      <ol className="flex max-w-xl list-decimal flex-col gap-2 pl-5 text-graphite">
        <li>Создайте колоду слева — например, по одному предмету.</li>
        <li>Вставьте конспект: AI сам составит вопросы и ответы.</li>
        <li>Повторяйте карточки, которые пришли по расписанию. Знакомые будут появляться реже.</li>
      </ol>
    </div>
  );
}
