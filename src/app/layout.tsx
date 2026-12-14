import type { Metadata } from "next";
import { Caveat, Onest } from "next/font/google";
import "./globals.css";

const onest = Onest({ variable: "--font-onest", subsets: ["latin", "cyrillic"] });
const caveat = Caveat({ variable: "--font-caveat", subsets: ["latin", "cyrillic"] });

export const metadata: Metadata = {
  title: "FlashMind — учебные карточки с AI",
  description: "Создавайте карточки вручную или из конспекта с помощью AI и учите их по системе Лейтнера.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru" className={`${onest.variable} ${caveat.variable} h-full antialiased`}>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
