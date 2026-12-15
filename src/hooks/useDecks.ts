"use client";

import { useMemo, useSyncExternalStore } from "react";
import { dayKey, recordAnswers } from "@/lib/activity";
import { activityStore } from "@/lib/activityStore";
import { api } from "@/lib/client/api";
import { createDeckChunked, deckStore } from "@/lib/deckStore";
import { reviewCard } from "@/lib/leitner";
import type { CardDraft, Deck } from "@/lib/types";

function updateDeck(deckId: string, change: (deck: Deck) => Deck) {
  deckStore.update((decks) => decks.map((d) => (d.id === deckId ? change(d) : d)));
}

/**
 * Операции над колодами. Каждая сначала идёт на сервер (Neon),
 * а локальный кеш обновляется ответом сервера. Ошибки пробрасываются в компонент.
 */
const actions = {
  async createDeck(name: string, drafts: CardDraft[] = []): Promise<string> {
    const deck = await createDeckChunked(name, drafts);
    deckStore.update((decks) => [...decks, deck]);
    return deck.id;
  },

  async renameDeck(deckId: string, name: string) {
    await api.renameDeck(deckId, name);
    updateDeck(deckId, (d) => ({ ...d, name }));
  },

  async deleteDeck(deckId: string) {
    await api.deleteDeck(deckId);
    deckStore.update((decks) => decks.filter((d) => d.id !== deckId));
  },

  async addCards(deckId: string, drafts: CardDraft[]) {
    const cards = await api.addCards(deckId, drafts);
    updateDeck(deckId, (d) => ({ ...d, cards: [...d.cards, ...cards] }));
  },

  async editCard(deckId: string, cardId: string, draft: CardDraft) {
    const card = await api.editCard(deckId, cardId, draft);
    updateDeck(deckId, (d) => ({
      ...d,
      cards: d.cards.map((c) => (c.id === cardId ? card : c)),
    }));
  },

  async deleteCard(deckId: string, cardId: string) {
    await api.deleteCard(deckId, cardId);
    updateDeck(deckId, (d) => ({
      ...d,
      cards: d.cards.filter((c) => c.id !== cardId),
    }));
  },

  /** Оптимистично: интерфейс сразу показывает следующую карточку, сервер догоняет. */
  async answerCard(deckId: string, cardId: string, knew: boolean) {
    const now = Date.now();
    updateDeck(deckId, (d) => ({
      ...d,
      cards: d.cards.map((c) => (c.id === cardId ? reviewCard(c, knew, now) : c)),
    }));
    activityStore.update((a) => recordAnswers(a, 1, now));
    try {
      const card = await api.reviewCard(deckId, cardId, knew, dayKey(now));
      updateDeck(deckId, (d) => ({
        ...d,
        cards: d.cards.map((c) => (c.id === cardId ? card : c)),
      }));
    } catch (error) {
      // Откатываемся к данным сервера, чтобы не показывать несохранённый прогресс.
      await Promise.all([deckStore.reload(), activityStore.reload()]);
      throw error;
    }
  },

  async resetProgress(deckId: string) {
    await api.resetProgress(deckId);
    const now = Date.now();
    updateDeck(deckId, (d) => ({
      ...d,
      cards: d.cards.map((c) => ({
        ...c,
        box: 1,
        dueAt: now,
        reviews: 0,
        correct: 0,
      })),
    }));
  },

  /** Засчитывает ответы теста в серию дней. */
  async recordQuiz(answers: number) {
    const now = Date.now();
    activityStore.update((a) => recordAnswers(a, answers, now));
    try {
      await api.addActivity(dayKey(now), answers);
    } catch (error) {
      await activityStore.reload(); // не показываем ответы, которые не сохранились
      throw error;
    }
  },

  reload: () => deckStore.reload(),
};

export type DeckActions = typeof actions;

/** Колоды из базы + операции над ними. */
export function useDecks() {
  const state = useSyncExternalStore(deckStore.subscribe, deckStore.getSnapshot, deckStore.getServerSnapshot);
  return useMemo(
    () => ({
      decks: state.data,
      status: state.status,
      error: state.status === "error" ? state.error : null,
      ...actions,
    }),
    [state],
  );
}

/** История занятий по дням. */
export function useActivity() {
  return useSyncExternalStore(activityStore.subscribe, activityStore.getSnapshot, activityStore.getServerSnapshot);
}
