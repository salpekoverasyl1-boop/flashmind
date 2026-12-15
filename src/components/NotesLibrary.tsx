"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAsyncAction } from "@/hooks/useAsyncAction";
import { useDecks } from "@/hooks/useDecks";
import { generateCardsLocally } from "@/lib/fallbackGenerator";
import { NOTES, NOTE_SUBJECTS, noteTermCount, type Note } from "@/lib/notes";
import { Button, FieldError } from "./ui";

/** Библиотека готовых конспектов с фильтром по предмету и поиском. */
export function NotesLibrary() {
  const router = useRouter();
  const { createDeck } = useDecks();
  const { run, pending, error } = useAsyncAction();
  const [subject, setSubject] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();
  const visible = NOTES.filter(
    (n) => (!subject || n.subject === subject) && (!q || `${n.title} ${n.subject} ${n.text}`.toLowerCase().includes(q)),
  );

  /** Сразу: карточки из строк «термин — определение», без AI. */
  function createInstantly(note: Note) {
    return run(async () => {
      const id = await createDeck(note.title, generateCardsLocally(note.text, 20));
      router.push(`/decks?deck=${id}&tab=study`);
    });
  }

  /** Через AI: пустая колода и открытый генератор с этим конспектом. */
  function createWithAi(note: Note) {
    return run(async () => {
      const id = await createDeck(note.title);
      router.push(`/decks?deck=${id}&tab=generate&note=${note.slug}`);
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-2">
        <Chip active={subject === null} onClick={() => setSubject(null)}>
          Все предметы
        </Chip>
        {NOTE_SUBJECTS.map((s) => (
          <Chip key={s} active={subject === s} onClick={() => setSubject(s)}>
            {s}
          </Chip>
        ))}
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Поиск по терминам"
          aria-label="Поиск по конспектам"
          className="ml-auto w-full rounded-md border border-ink/20 bg-paper px-3 py-1.5 text-sm focus:border-ink focus:outline-none sm:w-60"
        />
      </div>
      <FieldError id="notes-error" message={error} />

      {visible.length === 0 && (
        <p className="text-graphite">Ничего не нашлось. Попробуйте другое слово или выберите «Все предметы».</p>
      )}

      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((note) => (
          <li key={note.slug} className="flex flex-col rounded-md border border-ink/10 bg-paper p-5 shadow-sm">
            <p className="text-sm text-graphite">
              {note.subject}, {noteTermCount(note)} терминов
            </p>
            <h2 className="mt-1 text-xl font-bold">{note.title}</h2>
            <ul className="mt-3 flex flex-1 flex-col gap-1.5 border-l-2 border-margin/70 pl-3 text-sm text-graphite">
              {note.text
                .split("\n")
                .slice(0, 3)
                .map((line) => (
                  <li key={line} className="line-clamp-2">
                    {line}
                  </li>
                ))}
            </ul>
            <div className="mt-5 flex flex-wrap gap-2">
              <Button disabled={pending} onClick={() => createInstantly(note)}>
                Создать колоду
              </Button>
              <Button variant="ghost" disabled={pending} onClick={() => createWithAi(note)}>
                Через AI
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full border px-3 py-1 text-sm transition-colors ${
        active ? "border-ink bg-ink text-paper" : "border-ink/20 bg-paper text-ink hover:border-ink"
      }`}
    >
      {children}
    </button>
  );
}
