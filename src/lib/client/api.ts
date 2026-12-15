import type { Activity, Card, CardDraft, CardInput, Deck, LikeState } from "../types";

/** Ошибка API с текстом, который можно показать пользователю. */
export class ApiError extends Error {}

async function request<T>(method: string, url: string, body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError("Нет связи с сервером. Проверьте интернет и попробуйте ещё раз.");
  }
  if (res.status === 204) return undefined as T;
  const isJson = res.headers.get("content-type")?.includes("application/json");
  const data = isJson ? await res.json().catch(() => null) : null;
  if (!res.ok) throw new ApiError(data?.error ?? `Ошибка сервера (код ${res.status}).`);
  return data as T;
}

const deckUrl = (deckId: string) => `/api/decks/${encodeURIComponent(deckId)}`;
const cardUrl = (deckId: string, cardId: string) => `${deckUrl(deckId)}/cards/${encodeURIComponent(cardId)}`;

/** Типизированные вызовы серверного API. */
export const api = {
  listDecks: () => request<Deck[]>("GET", "/api/decks"),
  createDeck: (name: string, cards: CardInput[] = []) => request<Deck>("POST", "/api/decks", { name, cards }),
  renameDeck: (deckId: string, name: string) => request<{ id: string; name: string }>("PATCH", deckUrl(deckId), { name }),
  deleteDeck: (deckId: string) => request<void>("DELETE", deckUrl(deckId)),
  addCards: (deckId: string, cards: CardInput[]) => request<Card[]>("POST", `${deckUrl(deckId)}/cards`, { cards }),
  editCard: (deckId: string, cardId: string, draft: CardDraft) => request<Card>("PATCH", cardUrl(deckId, cardId), draft),
  deleteCard: (deckId: string, cardId: string) => request<void>("DELETE", cardUrl(deckId, cardId)),
  reviewCard: (deckId: string, cardId: string, knew: boolean, day: string) =>
    request<Card>("POST", `${cardUrl(deckId, cardId)}/review`, { knew, day }),
  resetProgress: (deckId: string) => request<void>("POST", `${deckUrl(deckId)}/reset`),
  getActivity: () => request<Activity>("GET", "/api/activity"),
  addActivity: (day: string, answers: number) => request<void>("POST", "/api/activity", { day, answers }),
  getLikes: () => request<LikeState>("GET", "/api/likes"),
  setLike: (liked: boolean) => request<LikeState>("POST", "/api/likes", { liked }),
};
