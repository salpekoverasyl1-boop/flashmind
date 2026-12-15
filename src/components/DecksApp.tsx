"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useDecks } from "@/hooks/useDecks";
import { DeckSidebar } from "./DeckSidebar";
import { DeckWorkspace, isTabId } from "./DeckWorkspace";
import { LoadState } from "./LoadState";

/**
 * Страница колод: список слева, выбранная колода справа.
 * Параметры адреса: ?deck=<id> — какую колоду открыть, ?tab=study|cards|generate|stats, ?note=<slug> — готовый конспект.
 */
export function DecksApp() {
  const params = useSearchParams();
  const initialDeckId = params.get("deck") ?? undefined;
  const initialTab = params.get("tab") ?? undefined;
  const initialNote = params.get("note") ?? undefined;
  const actions = useDecks();
  const { decks, status, error } = actions;
  const [selectedId, setSelectedId] = useState<string | null>(initialDeckId ?? null);

  // Если выбранная колода удалена или ещё не выбрана — берём первую.
  const selected = decks.find((d) => d.id === selectedId) ?? decks[0] ?? null;
  // Параметры из ссылки применяются к колоде из ссылки или, если её нет в адресе, к первой колоде.
  const openedFromLink = initialDeckId ? selected?.id === initialDeckId : selectedId === null;

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-5 py-8 md:grid-cols-[17rem_1fr] md:gap-10 md:px-8 md:py-12">
      <DeckSidebar
        decks={decks}
        selectedId={selected?.id ?? null}
        onSelect={setSelectedId}
        onCreate={async (name) => setSelectedId(await actions.createDeck(name))}
        onImport={async (name, cards) => setSelectedId(await actions.createDeck(name, cards))}
      />
      <main>
        {status !== "ready" && decks.length === 0 ? (
          <LoadState status={status === "error" ? "error" : "loading"} error={error} onRetry={actions.reload} />
        ) : selected ? (
          <DeckWorkspace
            key={selected.id}
            deck={selected}
            actions={actions}
            initialTab={openedFromLink && isTabId(initialTab) ? initialTab : undefined}
            initialNote={openedFromLink ? initialNote : undefined}
          />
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
        <p className="mt-3 font-hand text-[2rem] leading-8">С чего начать, если колод ещё нет?</p>
      </div>
      <p className="max-w-xl text-graphite">
        Создайте колоду слева и вставьте свой конспект или возьмите{" "}
        <Link
          href="/notes"
          className="font-medium text-ink underline decoration-rule decoration-2 underline-offset-4 hover:decoration-ink"
        >
          готовый из библиотеки
        </Link>
        . Карточки из него появятся за пару секунд.
      </p>
    </div>
  );
}
