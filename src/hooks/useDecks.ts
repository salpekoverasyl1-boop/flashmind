"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { getServerSnapshot, getSnapshot, setDecks, subscribe } from "@/lib/deckStore";
import { createCard, newId, reviewCard } from "@/lib/leitner";
import type { CardDraft, Deck } from "@/lib/types";

function updateDeck(deckId: string, change: (deck: Deck) => Deck) {
  setDecks((decks) => decks.map((d) => (d.id === deckId ? change(d) : d)));
}

/** Все операции над колодами и карточками в одном месте. */
export function useDecks() {
  const decks = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const createDeck = useCallback((name: string, drafts: CardDraft[] = []): string => {
    const id = newId();
    const now = Date.now();
    setDecks((all) => [...all, { id, name, createdAt: now, cards: drafts.map((d) => createCard(d, now)) }]);
    return id;
  }, []);

  const renameDeck = useCallback((deckId: string, name: string) => {
    updateDeck(deckId, (d) => ({ ...d, name }));
  }, []);

  const deleteDeck = useCallback((deckId: string) => {
    setDecks((all) => all.filter((d) => d.id !== deckId));
  }, []);

  const addCards = useCallback((deckId: string, drafts: CardDraft[]) => {
    const now = Date.now();
    updateDeck(deckId, (d) => ({ ...d, cards: [...d.cards, ...drafts.map((c) => createCard(c, now))] }));
  }, []);

  const editCard = useCallback((deckId: string, cardId: string, draft: CardDraft) => {
    updateDeck(deckId, (d) => ({
      ...d,
      cards: d.cards.map((c) => (c.id === cardId ? { ...c, ...draft } : c)),
    }));
  }, []);

  const deleteCard = useCallback((deckId: string, cardId: string) => {
    updateDeck(deckId, (d) => ({ ...d, cards: d.cards.filter((c) => c.id !== cardId) }));
  }, []);

  const answerCard = useCallback((deckId: string, cardId: string, knew: boolean) => {
    updateDeck(deckId, (d) => ({
      ...d,
      cards: d.cards.map((c) => (c.id === cardId ? reviewCard(c, knew) : c)),
    }));
  }, []);

  const resetProgress = useCallback((deckId: string) => {
    const now = Date.now();
    updateDeck(deckId, (d) => ({
      ...d,
      cards: d.cards.map((c) => ({ ...c, box: 1, dueAt: now, reviews: 0, correct: 0 })),
    }));
  }, []);

  return useMemo(
    () => ({ decks, createDeck, renameDeck, deleteDeck, addCards, editCard, deleteCard, answerCard, resetProgress }),
    [decks, createDeck, renameDeck, deleteDeck, addCards, editCard, deleteCard, answerCard, resetProgress],
  );
}

export type DeckActions = ReturnType<typeof useDecks>;
