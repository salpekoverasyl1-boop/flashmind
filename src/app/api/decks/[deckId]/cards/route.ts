import { badRequest, notFound, readJson, requireUuid, withUser } from "@/lib/server/http";
import { addCards } from "@/lib/server/repository";
import { validateCardList } from "@/lib/validation";

/** Добавляет карточки в конец колоды. Тело: { cards: [{ front, back }] }. */
export async function POST(request: Request, ctx: RouteContext<"/api/decks/[deckId]/cards">) {
  return withUser(async ({ db, userId }) => {
    const deckId = requireUuid((await ctx.params).deckId);
    const body = await readJson(request, 2_000_000);
    const cards = validateCardList(body.cards);
    if (!cards.ok) throw badRequest(cards.error);
    if (cards.value.length === 0) throw badRequest("Добавьте хотя бы одну карточку.");
    const created = await addCards(db, userId, deckId, cards.value);
    if (!created) throw notFound("Колода");
    return created;
  });
}
