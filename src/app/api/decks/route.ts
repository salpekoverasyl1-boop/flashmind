import { badRequest, readJson, withUser } from "@/lib/server/http";
import { createDeck, listDecks } from "@/lib/server/repository";
import { validateCardList, validateDeckName } from "@/lib/validation";

/** Все колоды текущего пользователя вместе с карточками. */
export async function GET() {
  return withUser(({ db, userId }) => listDecks(db, userId));
}

/** Создаёт колоду, при необходимости сразу с карточками. Тело: { name, cards? }. */
export async function POST(request: Request) {
  return withUser(async ({ db, userId }) => {
    const body = await readJson(request, 2_000_000);
    const name = validateDeckName(typeof body.name === "string" ? body.name : "");
    if (!name.ok) throw badRequest(name.error);
    const cards = validateCardList(body.cards ?? []);
    if (!cards.ok) throw badRequest(cards.error);
    return createDeck(db, userId, name.value, cards.value);
  });
}
