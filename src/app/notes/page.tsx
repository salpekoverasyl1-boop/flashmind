import type { Metadata } from "next";
import { NotesLibrary } from "@/components/NotesLibrary";
import { PageShell } from "@/components/PageShell";
import { NOTES } from "@/lib/notes";

export const metadata: Metadata = { title: "Готовые конспекты" };

export default function NotesPage() {
  return (
    <PageShell
      title="Готовые конспекты"
      lead={`${NOTES.length} конспектов по школьным и вузовским предметам. Выберите любой и получите колоду карточек за секунду.`}
    >
      <NotesLibrary />
    </PageShell>
  );
}
