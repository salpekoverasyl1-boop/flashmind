import { badRequest, notFound, readJson, requireUuid, withUser } from "@/lib/server/http";
import { deleteCard, updateCard } from "@/lib/server/repository";
import { validateCardDraft } from "@/lib/validation";

type Ctx = RouteContext<"/api/decks/[deckId]/cards/[cardId]">;

/** Правка карточки. Тело: { front, back }. */
export async function PATCH(request: Request, ctx: Ctx) {
  return withUser(async ({ db, userId }) => {
    const { deckId, cardId } = await ctx.params;
    const body = await readJson(request);
    const draft = validateCardDraft(
      typeof body.front === "string" ? body.front : "",
      typeof body.back === "string" ? body.back : "",
    );
    if (!draft.ok) throw badRequest(draft.error);
    const card = await updateCard(db, userId, requireUuid(deckId), requireUuid(cardId), draft.value);
    if (!card) throw notFound("Карточка");
    return card;
  });
}

export async function DELETE(_request: Request, ctx: Ctx) {
  return withUser(async ({ db, userId }) => {
    const { deckId, cardId } = await ctx.params;
    if (!(await deleteCard(db, userId, requireUuid(deckId), requireUuid(cardId)))) throw notFound("Карточка");
  });
}
