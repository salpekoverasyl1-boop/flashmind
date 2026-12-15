import type { ReactNode } from "react";

/** Общая обёртка страниц: ширина, отступы, заголовок и подзаголовок. */
export function PageShell({ title, lead, children }: { title: string; lead?: string; children: ReactNode }) {
  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-10 md:px-8 md:py-14">
      <div className="max-w-2xl">
        <h1 className="text-4xl font-black tracking-tight md:text-5xl">{title}</h1>
        {lead && <p className="mt-3 text-lg text-graphite">{lead}</p>}
      </div>
      {children}
    </main>
  );
}
