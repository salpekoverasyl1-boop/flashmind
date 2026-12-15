"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { useAsyncAction } from "@/hooks/useAsyncAction";
import { parseDeckFile, validateImportFileSize } from "@/lib/validation";
import type { CardDraft } from "@/lib/types";
import { FieldError } from "./ui";

/** Импорт колоды из JSON-файла с проверкой формата. */
export function ImportDeck({ onImport }: { onImport: (name: string, cards: CardDraft[]) => Promise<void> }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const { run, pending, error, setError } = useAsyncAction();
  const [done, setDone] = useState<string | null>(null);

  async function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    setDone(null);
    if (!file) return;
    const sizeCheck = validateImportFileSize(file.size);
    if (!sizeCheck.ok) return setError(sizeCheck.error);
    const result = parseDeckFile(await file.text());
    if (!result.ok) return setError(result.error);
    const { name, cards } = result.value;
    if (!(await run(() => onImport(name, cards)))) return;
    setDone(`Импортирована колода «${result.value.name}»: ${result.value.cards.length} карт.`);
  }

  return (
    <div className="flex flex-col gap-1.5">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={pending}
        className="self-start text-sm font-medium text-ink underline decoration-rule decoration-2 underline-offset-4 hover:decoration-ink"
      >
        Импортировать колоду из JSON
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="application/json,.json"
        className="sr-only"
        onChange={handleFile}
        aria-label="Файл колоды"
        aria-describedby="import-error"
      />
      <FieldError id="import-error" message={error} />
      {done && <p className="text-sm text-graphite">{done}</p>}
    </div>
  );
}
