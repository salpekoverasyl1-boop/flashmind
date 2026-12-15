import { badRequest, readJson, withUser } from "@/lib/server/http";
import { getLikes, setLike } from "@/lib/server/repository";

/** Сколько людей отметили проект и отметил ли текущий пользователь. */
export async function GET() {
  return withUser(({ db, userId }) => getLikes(db, userId));
}

/** Ставит или снимает лайк. Тело: { liked: boolean }. */
export async function POST(request: Request) {
  return withUser(async ({ db, userId }) => {
    const body = await readJson(request);
    if (typeof body.liked !== "boolean") throw badRequest("Поле liked должно быть true или false.");
    return setLike(db, userId, body.liked);
  });
}
