import { DAY_KEY_PATTERN } from "@/lib/activity";
import { badRequest, notFound, readJson, requireUuid, withUser } from "@/lib/server/http";
import { reviewCard } from "@/lib/server/repository";

/**
 * Ответ в режиме изучения. Тело: { knew: boolean, day: "YYYY-MM-DD" }.
 * День передаёт браузер, чтобы серия считалась в часовом поясе пользователя.
 */
export async function POST(request: Request, ctx: RouteContext<"/api/decks/[deckId]/cards/[cardId]/review">) {
  return withUser(async ({ db, userId }) => {
    const { deckId, cardId } = await ctx.params;
    const body = await readJson(request);
    if (typeof body.knew !== "boolean") throw badRequest("Поле knew должно быть true или false.");
    if (typeof body.day !== "string" || !DAY_KEY_PATTERN.test(body.day))
      throw badRequest("Поле day должно быть датой YYYY-MM-DD.");
    const card = await reviewCard(db, userId, requireUuid(deckId), requireUuid(cardId), body.knew, body.day);
    if (!card) throw notFound("Карточка");
    return card;
  });
}
