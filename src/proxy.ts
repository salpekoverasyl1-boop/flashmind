import { NextResponse, type NextRequest } from "next/server";
import { USER_COOKIE, USER_COOKIE_MAX_AGE, isUuid } from "@/lib/server/user";

/**
 * Выдаёт каждому браузеру анонимный id в httpOnly-cookie.
 * По нему API находит колоды пользователя без регистрации.
 */
export function proxy(request: NextRequest) {
  if (isUuid(request.cookies.get(USER_COOKIE)?.value)) return NextResponse.next();

  const id = crypto.randomUUID();
  // Кладём cookie и в текущий запрос, чтобы API увидел его уже при первом обращении.
  request.cookies.set(USER_COOKIE, id);
  const response = NextResponse.next({ request });
  response.cookies.set(USER_COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: USER_COOKIE_MAX_AGE,
    path: "/",
  });
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
