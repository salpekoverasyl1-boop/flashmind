import type { Metadata } from "next";
import { Suspense } from "react";
import { DecksApp } from "@/components/DecksApp";

export const metadata: Metadata = { title: "Колоды" };

/**
 * Параметры адреса читаются на клиенте (см. DecksApp), поэтому оболочка страницы
 * пререндерится статически, а Suspense ждёт только параметры.
 */
export default function DecksPage() {
  return (
    <Suspense fallback={<p className="mx-auto max-w-6xl px-5 py-12 text-graphite md:px-8">Загружаю колоды…</p>}>
      <DecksApp />
    </Suspense>
  );
}
