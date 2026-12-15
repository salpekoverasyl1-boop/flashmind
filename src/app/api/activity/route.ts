import { DAY_KEY_PATTERN } from "@/lib/activity";
import { badRequest, readJson, withUser } from "@/lib/server/http";
import { addActivity, getActivity } from "@/lib/server/repository";

/** История занятий по дням: { "2026-12-15": 12, ... }. */
export async function GET() {
  return withUser(({ db, userId }) => getActivity(db, userId));
}

/** Засчитывает ответы из теста. Тело: { day: "YYYY-MM-DD", answers: число 1–100 }. */
export async function POST(request: Request) {
  return withUser(async ({ db, userId }) => {
    const body = await readJson(request);
    if (typeof body.day !== "string" || !DAY_KEY_PATTERN.test(body.day))
      throw badRequest("Поле day должно быть датой YYYY-MM-DD.");
    const answers = body.answers;
    if (typeof answers !== "number" || !Number.isInteger(answers) || answers < 1 || answers > 100) {
      throw badRequest("Поле answers — целое число от 1 до 100.");
    }
    await addActivity(db, userId, body.day, answers);
  });
}
