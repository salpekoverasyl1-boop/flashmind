import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { BOX_INTERVAL_DAYS } from "@/lib/leitner";
import type { Box } from "@/lib/types";

export const metadata: Metadata = { title: "Как это работает" };

const BOXES: Box[] = [1, 2, 3, 4, 5];

const FAQ = [
  {
    id: "faq-storage",
    q: "Где хранятся мои карточки?",
    a: "В базе данных Neon Postgres. Регистрация не нужна: браузер получает анонимный идентификатор в cookie, и по нему сервер находит ваши колоды. Если очистить cookie или открыть сайт в другом браузере, будет новый пустой профиль. Чтобы перенести колоду, используйте экспорт и импорт JSON.",
  },
  {
    id: "faq-ai",
    q: "Как AI составляет карточки?",
    a: "Текст конспекта отправляется на сервер, где модель через Vercel AI Gateway возвращает карточки в строгом формате (схема Zod). Модели велено брать факты только из вашего текста. Если AI недоступен, карточки составит простой локальный алгоритм из строк вида «Термин — определение».",
  },
  {
    id: "faq-leitner",
    q: "Почему одни карточки появляются каждый день, а другие редко?",
    a: "Это система Лейтнера: чем лучше вы знаете карточку, тем в более дальнюю коробку она попадает и тем реже показывается. Ошибка возвращает карточку в первую коробку.",
  },
  {
    id: "faq-streak",
    q: "Что считается в серии дней?",
    a: "День засчитывается, если вы ответили хотя бы на одну карточку в режиме повторения или прошли тест. Серия не сгорает, пока не закончился сегодняшний день.",
  },
];

export default function AboutPage() {
  return (
    <PageShell
      title="Как это работает"
      lead="FlashMind построен на интервальных повторениях: вы тратите время только на то, что начинаете забывать."
    >
      <section aria-labelledby="leitner-title" className="flex flex-col gap-4">
        <h2 id="leitner-title" className="text-2xl font-bold">
          Пять коробок Лейтнера
        </h2>
        <ol className="grid gap-3 sm:grid-cols-5">
          {BOXES.map((box) => (
            <li key={box} className="index-card rounded-sm py-3 pr-4 pl-14 shadow-sm">
              <p className="text-sm text-graphite">Коробка {box}</p>
              <p className="mt-1 font-hand text-2xl leading-8">
                {BOX_INTERVAL_DAYS[box] === 0 ? "каждый день" : `через ${BOX_INTERVAL_DAYS[box]} дн.`}
              </p>
            </li>
          ))}
        </ol>
        <p className="max-w-2xl text-graphite">
          Новая карточка лежит в первой коробке. Ответ «Знаю» переносит её на одну коробку дальше, «Не знаю» возвращает в первую.
          Карточки из пятой коробки считаются выученными.
        </p>
      </section>

      <section aria-labelledby="faq-title" className="flex max-w-3xl flex-col gap-3">
        <h2 id="faq-title" className="text-2xl font-bold">
          Вопросы и ответы
        </h2>
        {FAQ.map((item) => (
          <details key={item.id} id={item.id} className="group rounded-md border border-ink/10 bg-paper p-4 open:border-ink/30">
            <summary className="cursor-pointer font-medium marker:text-margin">{item.q}</summary>
            <p className="mt-2 text-graphite">{item.a}</p>
          </details>
        ))}
      </section>
    </PageShell>
  );
}
