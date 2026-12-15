import Link from "next/link";
import { NOTES } from "@/lib/notes";

/**
 * Шесть разделов на главной. Оформлены как разделители картотеки:
 * у каждого язычок сверху, и язычки сдвинуты, как в настоящем ящике с карточками.
 */
const SECTIONS = [
  {
    href: "/decks",
    tab: "Колоды",
    title: "Свои колоды",
    text: "Создавайте колоды по предметам, добавляйте и правьте карточки, ищите по тексту. Всё сохраняется в базе.",
    action: "Открыть колоды",
  },
  {
    href: "/notes",
    tab: "Конспекты",
    title: `${NOTES.length} готовых конспектов`,
    text: "Биология, физика, история, SQL, английский и другие. Один клик, и колода готова.",
    action: "Выбрать конспект",
  },
  {
    href: "/decks?tab=generate",
    tab: "AI",
    title: "Карточки из конспекта",
    text: "Вставьте текст лекции, и AI составит вопросы и ответы строго по нему. Лишние можно убрать до сохранения.",
    action: "Сгенерировать",
  },
  {
    href: "/decks?tab=study",
    tab: "Повторение",
    title: "Интервальные повторения",
    text: "Карточка переворачивается по клику. «Знаю» отправляет её в следующую коробку Лейтнера, «Не знаю» возвращает в первую.",
    action: "Повторять",
  },
  {
    href: "/quiz",
    tab: "Тест",
    title: "Тест с вариантами",
    text: "Четыре варианта ответа, один верный. В конце процент и разбор ошибок с правильными ответами.",
    action: "Пройти тест",
  },
  {
    href: "/progress",
    tab: "Прогресс",
    title: "Серия и календарь",
    text: "Сколько дней подряд вы занимаетесь, календарь активности за 16 недель и прогресс каждой колоды.",
    action: "Смотреть прогресс",
  },
] as const;

const TAB_OFFSETS = ["ml-5", "ml-[38%]", "ml-auto mr-5"];

export default function Home() {
  return (
    <main>
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pt-12 pb-16 md:grid-cols-[1.1fr_1fr] md:px-8 md:pt-20 md:pb-24">
        <div>
          <h1 className="text-5xl leading-[1.02] font-black tracking-tight text-balance md:text-7xl">
            Конспект за вечер, память на месяцы
          </h1>
          <p className="mt-6 max-w-lg text-lg text-graphite">
            FlashMind превращает лекции в учебные карточки с помощью AI и подсказывает, что повторить сегодня, чтобы к экзамену
            всё помнилось.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/notes" className="rounded-md bg-ink px-5 py-3 font-medium text-paper hover:bg-[#2a3d66]">
              Начать с готового конспекта
            </Link>
            <Link href="/decks" className="rounded-md border border-ink/25 px-5 py-3 font-medium hover:border-ink hover:bg-paper">
              Мои колоды
            </Link>
          </div>
        </div>

        <div className="hero-stack relative mx-auto h-80 w-full max-w-md" aria-hidden>
          <HeroCard className="hero-card-3" label="Ответ" text="Органоид, где вырабатывается энергия клетки" />
          <HeroCard className="hero-card-2" label="Вопрос" text="Что такое закон Ома?" />
          <HeroCard className="hero-card-1" label="Вопрос" text="Что такое митохондрия?" />
        </div>
      </section>

      <section aria-labelledby="sections-title" className="border-t border-ink/10 bg-paper/50">
        <div className="mx-auto max-w-6xl px-5 py-16 md:px-8">
          <h2 id="sections-title" className="text-3xl font-black tracking-tight">
            Что внутри
          </h2>
          <ul className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {SECTIONS.map((s, i) => (
              <li key={s.href} className="flex flex-col">
                <span
                  className={`${TAB_OFFSETS[i % 3]} w-fit rounded-t-md border border-b-0 border-ink/15 bg-paper px-4 pt-1.5 pb-1 text-sm font-medium text-graphite`}
                >
                  {s.tab}
                </span>
                <Link
                  href={s.href}
                  className="group flex flex-1 flex-col rounded-md border border-ink/15 bg-paper p-6 shadow-[0_1px_0_rgba(27,42,74,0.08)] transition-colors hover:border-ink/50"
                >
                  <h3 className="text-xl font-bold">{s.title}</h3>
                  <p className="mt-2 flex-1 text-graphite">{s.text}</p>
                  <span className="mt-5 text-sm font-medium underline decoration-rule decoration-2 underline-offset-4 group-hover:decoration-margin">
                    {s.action}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="steps-title" className="mx-auto max-w-6xl px-5 py-16 md:px-8">
        <h2 id="steps-title" className="text-3xl font-black tracking-tight">
          Три шага до экзамена
        </h2>
        <ol className="mt-8 grid gap-8 md:grid-cols-3">
          {[
            ["Соберите колоду", "Возьмите готовый конспект или вставьте свой текст — AI составит карточки."],
            ["Повторяйте по расписанию", "Каждый день приложение показывает только те карточки, которые пора освежить."],
            ["Проверьте себя тестом", "Перед экзаменом пройдите тест и разберите ошибки."],
          ].map(([title, text], i) => (
            <li key={title} className="flex gap-4">
              <span className="font-hand text-5xl leading-none text-margin">{i + 1}</span>
              <div>
                <h3 className="font-bold">{title}</h3>
                <p className="mt-1 text-graphite">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}

function HeroCard({ className, label, text }: { className: string; label: string; text: string }) {
  return (
    <div
      className={`hero-card index-card absolute inset-x-0 top-6 mx-auto h-56 w-[92%] rounded-sm py-4 pr-6 pl-16 shadow-[0_1px_2px_rgba(27,42,74,0.15),0_18px_36px_-16px_rgba(27,42,74,0.45)] ${className}`}
    >
      <p className="text-sm font-medium text-graphite">{label}</p>
      <p className="mt-3 font-hand text-[2rem] leading-8 text-ink">{text}</p>
    </div>
  );
}
