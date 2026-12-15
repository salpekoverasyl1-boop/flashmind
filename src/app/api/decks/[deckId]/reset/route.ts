import { notFound, requireUuid, withUser } from "@/lib/server/http";
import { resetProgress } from "@/lib/server/repository";

/** Сбрасывает прогресс: все карточки колоды возвращаются в первую коробку. */
export async function POST(_request: Request, ctx: RouteContext<"/api/decks/[deckId]/reset">) {
  return withUser(async ({ db, userId }) => {
    const deckId = requireUuid((await ctx.params).deckId);
    if (!(await resetProgress(db, userId, deckId))) throw notFound("Колода");
  });
}
