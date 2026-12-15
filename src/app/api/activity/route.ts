import { badRequest, readJson, withUser } from "@/lib/server/http";
import { addActivity, getActivity } from "@/lib/server/repository";
import { validateAnswerCount, validateDayKey } from "@/lib/validation";

/** История занятий по дням: { "2026-12-15": 12, ... }. */
export async function GET() {
  return withUser(({ db, userId }) => getActivity(db, userId));
}

/** Засчитывает ответы из теста. Тело: { day: "YYYY-MM-DD", answers: число }. */
export async function POST(request: Request) {
  return withUser(async ({ db, userId }) => {
    const body = await readJson(request);
    const day = validateDayKey(body.day);
    if (!day.ok) throw badRequest(day.error);
    const answers = validateAnswerCount(body.answers);
    if (!answers.ok) throw badRequest(answers.error);
    await addActivity(db, userId, day.value, answers.value);
  });
}
