import type { Metadata } from "next";
import { Caveat, Onest } from "next/font/google";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

const onest = Onest({
  variable: "--font-onest",
  subsets: ["latin", "cyrillic"],
});
const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin", "cyrillic"],
});

export const metadata: Metadata = {
  title: {
    default: "FlashMind — учебные карточки с AI",
    template: "%s — FlashMind",
  },
  description: "Создавайте карточки из конспектов с помощью AI, учите их по системе Лейтнера, проверяйте себя тестами.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru" className={`${onest.variable} ${caveat.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <SiteHeader />
        <div className="flex-1">{children}</div>
        <footer className="border-t border-ink/10 px-5 py-6 text-center text-sm text-graphite">
          FlashMind — финальный проект Vibe Coding Sprint. Данные хранятся в Neon Postgres.
        </footer>
      </body>
    </html>
  );
}
