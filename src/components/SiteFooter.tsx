import Link from "next/link";
import { NOTES } from "@/lib/notes";
import { LikeButton } from "./LikeButton";

const REPO = "https://github.com/salpekoverasyl1-boop/flashmind";

const COLUMNS = [
  {
    title: "О проекте",
    links: [
      { href: "/#sections-title", label: "Возможности" },
      { href: "/decks", label: "Мои колоды" },
      { href: "/notes", label: `Готовые конспекты (${NOTES.length})` },
      { href: "/quiz", label: "Тест" },
      { href: "/progress", label: "Прогресс и серия" },
    ],
  },
  {
    title: "Помощь",
    links: [
      { href: "/about", label: "Как это работает" },
      { href: "/about#faq-title", label: "Вопросы и ответы" },
      { href: "/about#faq-storage", label: "Где хранятся данные" },
      { href: `${REPO}#readme`, label: "Инструкция по запуску" },
      { href: `${REPO}/issues`, label: "Сообщить об ошибке" },
    ],
  },
] as const;

/** Подвал сайта: разделы, исходный код, стек, призыв к действию, лайк. */
export function SiteFooter() {
  return (
    <footer className="footer-ruled mt-16 text-paper/75">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:grid-cols-2 md:px-8 lg:grid-cols-[1fr_1fr_0.8fr_1.1fr_1.3fr]">
        {COLUMNS.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h2 className="text-2xl font-bold text-paper">{col.title}</h2>
            <ul className="mt-5 flex flex-col gap-2.5">
              {col.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="hover:text-paper hover:underline hover:decoration-margin hover:underline-offset-4"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <div>
          <h2 className="text-2xl font-bold text-paper">Код</h2>
          <a
            href={REPO}
            className="mt-5 inline-flex items-center gap-2 rounded-md bg-paper/10 px-3 py-2 hover:bg-paper/20 hover:text-paper"
            aria-label="Исходный код на GitHub"
          >
            <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="currentColor">
              <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.56-.29-5.25-1.28-5.25-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.7 5.39-5.27 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5z" />
            </svg>
            GitHub
          </a>
          <p className="mt-5 text-sm leading-6">Next.js, Neon Postgres, Vercel AI SDK, Tailwind CSS</p>
        </div>

        <div>
          <p className="text-sm">Финальный проект курса</p>
          <p className="mt-1 text-2xl font-bold text-paper">Vibe Coding Sprint</p>
          <p className="mt-8 font-hand text-4xl text-paper/40">FlashMind</p>
          <p className="mt-2 text-sm leading-6">© 2026 FlashMind. Учебные карточки с AI.</p>
        </div>

        <div className="flex flex-col items-start gap-6">
          <Link
            href="/notes"
            className="rounded-md bg-marker px-6 py-3.5 text-lg font-bold text-ink shadow-[0_6px_20px_-8px_rgba(245,230,99,0.6)] hover:bg-[#f8ec8a]"
          >
            Создать колоду
          </Link>
          <ul className="flex flex-col gap-2.5 text-sm">
            <li>Регистрация не нужна: профиль привязан к браузеру.</li>
            <li>
              <Link
                href="/about#faq-storage"
                className="text-paper underline decoration-paper/40 underline-offset-4 hover:decoration-margin"
              >
                Как хранятся данные
              </Link>
            </li>
            <li>
              <a
                href={`${REPO}/blob/main/REFLECTION.md`}
                className="text-paper underline decoration-paper/40 underline-offset-4 hover:decoration-margin"
              >
                Как проект делался с AI
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="flex justify-center px-5 pb-10">
        <LikeButton />
      </div>
    </footer>
  );
}
