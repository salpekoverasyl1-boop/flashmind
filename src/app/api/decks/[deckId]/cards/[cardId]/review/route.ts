import { badRequest, notFound, readJson, requireUuid, withUser } from "@/lib/server/http";
import { reviewCard } from "@/lib/server/repository";
import { validateDayKey } from "@/lib/validation";

/**
 * Ответ в режиме изучения. Тело: { knew: boolean, day: "YYYY-MM-DD" }.
 * День передаёт браузер, чтобы серия считалась в часовом поясе пользователя.
 */
export async function POST(request: Request, ctx: RouteContext<"/api/decks/[deckId]/cards/[cardId]/review">) {
  return withUser(async ({ db, userId }) => {
    const { deckId, cardId } = await ctx.params;
    const body = await readJson(request);
    if (typeof body.knew !== "boolean") throw badRequest("Поле knew должно быть true или false.");
    const day = validateDayKey(body.day);
    if (!day.ok) throw badRequest(day.error);
    const card = await reviewCard(db, userId, requireUuid(deckId), requireUuid(cardId), body.knew, day.value);
    if (!card) throw notFound("Карточка");
    return card;
  });
}
