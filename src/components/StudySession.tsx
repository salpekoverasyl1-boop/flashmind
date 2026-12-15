"use client";

import { useState } from "react";
import { useAsyncAction } from "@/hooks/useAsyncAction";
import { dueCards } from "@/lib/leitner";
import type { Deck } from "@/lib/types";
import { Button, FieldError } from "./ui";

interface Props {
  deck: Deck;
  onAnswer: (cardId: string, knew: boolean) => Promise<void>;
}

/**
 * Режим изучения. Очередь фиксируется при старте сессии,
 * чтобы карточка «не знаю» не появлялась бесконечно в той же сессии.
 */
export function StudySession({ deck, onAnswer }: Props) {
  const [queue, setQueue] = useState<string[] | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [score, setScore] = useState({ knew: 0, missed: 0 });
  const save = useAsyncAction();

  const due = dueCards(deck);

  function start() {
    setQueue(due.map((c) => c.id));
    setFlipped(false);
    setScore({ knew: 0, missed: 0 });
  }

  if (deck.cards.length === 0) {
    return <p className="text-graphite">Чтобы учить, добавьте в колоду хотя бы одну карточку.</p>;
  }

  if (queue === null) {
    return (
      <div className="flex flex-col items-start gap-4">
        <p className="text-lg">
          {due.length > 0 ? (
            <>
              К повтору сегодня: <span className="marker font-bold">{due.length}</span> из {deck.cards.length}.
            </>
          ) : (
            "На сегодня всё повторено. Возвращайтесь завтра — карточки придут по расписанию."
          )}
        </p>
        <Button onClick={start} disabled={due.length === 0}>
          Начать повторение
        </Button>
      </div>
    );
  }

  const currentId = queue[0];
  const card = deck.cards.find((c) => c.id === currentId);

  if (!card) {
    const total = score.knew + score.missed;
    return (
      <div className="flex flex-col items-start gap-4">
        <h3 className="text-2xl font-black">Сессия окончена</h3>
        <p className="text-lg">
          Знали <span className="marker font-bold">{score.knew}</span> из {total}. Карточки, которые не вспомнились, вернутся в
          первую коробку.
        </p>
        <Button variant="ghost" onClick={() => setQueue(null)}>
          Готово
        </Button>
      </div>
    );
  }

  function answer(knew: boolean) {
    // Не ждём сервер: следующая карточка показывается сразу, ошибка — строкой ниже.
    void save.run(() => onAnswer(currentId, knew));
    setScore((s) => (knew ? { ...s, knew: s.knew + 1 } : { ...s, missed: s.missed + 1 }));
    setQueue((q) => (q ? q.slice(1) : q));
    setFlipped(false);
  }

  return (
    <div className="flex flex-col items-center gap-6">
      <p className="self-stretch text-sm text-graphite">
        Осталось карточек: {queue.length}. Сейчас из коробки {card.box}.
      </p>

      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        className="flip-scene w-full max-w-xl text-left"
        aria-label={flipped ? "Показать вопрос" : "Показать ответ"}
      >
        <div key={card.id} className="flip-inner relative h-72" data-flipped={flipped}>
          <CardFace label="Вопрос" text={card.front} hidden={flipped} />
          <CardFace label="Ответ" text={card.back} hidden={!flipped} back />
        </div>
      </button>

      {flipped ? (
        <div className="flex gap-3">
          <Button variant="danger" onClick={() => answer(false)}>
            Не знаю
          </Button>
          <Button onClick={() => answer(true)}>Знаю</Button>
        </div>
      ) : (
        <p className="text-sm text-graphite">Вспомните ответ и нажмите на карточку</p>
      )}
      <FieldError id="answer-error" message={save.error && `Ответ не сохранился: ${save.error}`} />
    </div>
  );
}

function CardFace({ label, text, hidden, back = false }: { label: string; text: string; hidden: boolean; back?: boolean }) {
  return (
    <div
      className={`flip-face index-card absolute inset-0 overflow-auto rounded-sm py-4 pr-6 pl-16 shadow-[0_1px_2px_rgba(27,42,74,0.15),0_12px_28px_-12px_rgba(27,42,74,0.35)] ${back ? "flip-back" : ""}`}
      aria-hidden={hidden}
    >
      <p className="text-sm font-medium text-graphite">{label}</p>
      <p className="mt-3 font-hand text-[2rem] leading-8 text-ink">{text}</p>
    </div>
  );
}
