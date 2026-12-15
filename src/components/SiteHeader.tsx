"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export const NAV = [
  { href: "/decks", label: "Колоды" },
  { href: "/notes", label: "Конспекты" },
  { href: "/quiz", label: "Тест" },
  { href: "/progress", label: "Прогресс" },
  { href: "/about", label: "Как это работает" },
] as const;

/** Шапка сайта: логотип и навигация, текущий раздел подчёркнут красной линией поля. */
export function SiteHeader() {
  const pathname = usePathname();
  return (
    <header className="border-b border-ink/10 bg-paper/70 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-2 px-5 py-3 md:px-8">
        <Link href="/" className="text-xl font-black tracking-tight">
          FlashMind
        </Link>
        <nav aria-label="Разделы сайта" className="-mx-2 flex gap-1 overflow-x-auto">
          {NAV.map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-md px-2.5 py-1.5 text-sm font-medium whitespace-nowrap transition-colors ${
                  active
                    ? "text-ink underline decoration-margin decoration-2 underline-offset-[6px]"
                    : "text-graphite hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
