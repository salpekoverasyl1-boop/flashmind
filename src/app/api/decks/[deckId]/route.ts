import { badRequest, notFound, readJson, requireUuid, withUser } from "@/lib/server/http";
import { deleteDeck, renameDeck } from "@/lib/server/repository";
import { validateDeckName } from "@/lib/validation";

/** Переименование колоды. Тело: { name }. */
export async function PATCH(request: Request, ctx: RouteContext<"/api/decks/[deckId]">) {
  return withUser(async ({ db, userId }) => {
    const deckId = requireUuid((await ctx.params).deckId);
    const body = await readJson(request);
    const name = validateDeckName(typeof body.name === "string" ? body.name : "");
    if (!name.ok) throw badRequest(name.error);
    if (!(await renameDeck(db, userId, deckId, name.value))) throw notFound("Колода");
    return { id: deckId, name: name.value };
  });
}

/** Удаление колоды вместе с карточками. */
export async function DELETE(_request: Request, ctx: RouteContext<"/api/decks/[deckId]">) {
  return withUser(async ({ db, userId }) => {
    const deckId = requireUuid((await ctx.params).deckId);
    if (!(await deleteDeck(db, userId, deckId))) throw notFound("Колода");
  });
}
