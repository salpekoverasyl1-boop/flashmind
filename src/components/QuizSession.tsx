"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useDecks } from "@/hooks/useDecks";
import { QUIZ_OPTIONS, buildQuiz, quizCapacity } from "@/lib/quiz";
import type { QuizQuestion } from "@/lib/types";
import { validateQuizCount } from "@/lib/validation";
import { LoadState } from "./LoadState";
import { Button, FieldError, inputClass } from "./ui";

type Phase =
  | { kind: "setup" }
  | {
      kind: "running";
      questions: QuizQuestion[];
      index: number;
      picked: string | null;
      answers: string[];
    }
  | { kind: "done"; questions: QuizQuestion[]; answers: string[] };

/** Тест с вариантами ответа: настройка, вопросы, итог с разбором ошибок. */
export function QuizSession() {
  const { decks, status, error, reload, recordQuiz } = useDecks();
  const [deckId, setDeckId] = useState("");
  const [count, setCount] = useState("10");
  const [formError, setFormError] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>({ kind: "setup" });

  if (status !== "ready" && decks.length === 0) {
    return <LoadState status={status === "error" ? "error" : "loading"} error={error} onRetry={reload} />;
  }

  const eligible = decks.filter((d) => quizCapacity(d.cards) > 0);
  if (eligible.length === 0) {
    return (
      <p className="max-w-xl text-graphite">
        Для теста нужна колода, в которой хотя бы {QUIZ_OPTIONS} карточки с разными ответами.{" "}
        <Link href="/notes" className="font-medium text-ink underline decoration-rule decoration-2 underline-offset-4">
          Возьмите готовый конспект
        </Link>{" "}
        или добавьте карточки в свою колоду.
      </p>
    );
  }

  const deck = eligible.find((d) => d.id === deckId) ?? eligible[0];

  function start(e: FormEvent) {
    e.preventDefault();
    const check = validateQuizCount(count, deck.cards.length);
    if (!check.ok) return setFormError(check.error);
    setFormError(null);
    setPhase({
      kind: "running",
      questions: buildQuiz(deck.cards, check.value),
      index: 0,
      picked: null,
      answers: [],
    });
  }

  if (phase.kind === "setup") {
    return (
      <form onSubmit={start} noValidate className="flex max-w-xl flex-col gap-4 rounded-lg bg-paper p-5 shadow-sm">
        <label className="flex flex-col gap-1 text-sm font-medium">
          Колода
          <select value={deck.id} onChange={(e) => setDeckId(e.target.value)} className={inputClass}>
            {eligible.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} ({d.cards.length} карт.)
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium">
          Сколько вопросов (до {deck.cards.length})
          <input
            type="number"
            min={1}
            max={deck.cards.length}
            value={count}
            onChange={(e) => setCount(e.target.value)}
            className={`${inputClass} max-w-32`}
            aria-invalid={!!formError}
            aria-describedby="quiz-error"
          />
        </label>
        <FieldError id="quiz-error" message={formError} />
        <Button type="submit" className="self-start">
          Начать тест
        </Button>
      </form>
    );
  }

  if (phase.kind === "done") {
    const correct = phase.questions.filter((q, i) => q.answer === phase.answers[i]).length;
    const mistakes = phase.questions.map((q, i) => ({ q, given: phase.answers[i] })).filter(({ q, given }) => q.answer !== given);
    const percent = Math.round((correct / phase.questions.length) * 100);
    return (
      <div className="flex max-w-2xl flex-col gap-6">
        <div>
          <p className="text-6xl font-black">{percent}%</p>
          <p className="mt-2 text-lg">
            Верно {correct} из {phase.questions.length}.{" "}
            {percent >= 80 ? "Отличный результат." : "Повторите карточки с ошибками и пройдите тест ещё раз."}
          </p>
        </div>
        {mistakes.length > 0 && (
          <section aria-labelledby="mistakes-title" className="flex flex-col gap-2">
            <h2 id="mistakes-title" className="text-lg font-bold">
              Разбор ошибок
            </h2>
            <ul className="flex flex-col gap-2">
              {mistakes.map(({ q, given }) => (
                <li key={q.cardId} className="rounded-md border border-ink/10 bg-paper p-4">
                  <p className="font-medium">{q.question}</p>
                  <p className="mt-1 text-sm text-margin">Ваш ответ: {given}</p>
                  <p className="text-sm">
                    Верно: <span className="marker">{q.answer}</span>
                  </p>
                </li>
              ))}
            </ul>
          </section>
        )}
        <div className="flex gap-2">
          <Button onClick={() => setPhase({ kind: "setup" })}>Пройти ещё раз</Button>
          <Link
            href={`/decks?deck=${deck.id}&tab=study`}
            className="rounded-md border border-ink/25 px-3.5 py-2 text-sm font-medium hover:border-ink"
          >
            Повторить колоду
          </Link>
        </div>
      </div>
    );
  }

  const question = phase.questions[phase.index];
  const isLast = phase.index === phase.questions.length - 1;

  function pick(option: string) {
    if (phase.kind !== "running" || phase.picked) return;
    setPhase({ ...phase, picked: option, answers: [...phase.answers, option] });
  }

  function next() {
    if (phase.kind !== "running") return;
    if (isLast) {
      setPhase({
        kind: "done",
        questions: phase.questions,
        answers: phase.answers,
      });
      // Ответы теста засчитываются в серию дней; ошибка сети не мешает увидеть результат.
      void recordQuiz(phase.questions.length).catch(() => undefined);
    } else {
      setPhase({ ...phase, index: phase.index + 1, picked: null });
    }
  }

  return (
    <div className="flex max-w-2xl flex-col gap-5">
      <div className="flex items-center gap-3 text-sm text-graphite">
        <span>
          Вопрос {phase.index + 1} из {phase.questions.length}
        </span>
        <div className="h-1.5 flex-1 rounded-full bg-rule/60" aria-hidden>
          <div
            className="h-full rounded-full bg-ink transition-[width]"
            style={{
              width: `${(phase.index / phase.questions.length) * 100}%`,
            }}
          />
        </div>
      </div>
      <div className="index-card rounded-sm py-4 pr-6 pl-16 shadow-[0_12px_28px_-12px_rgba(27,42,74,0.35)]">
        <p className="text-sm font-medium text-graphite">Вопрос</p>
        <p className="mt-3 min-h-16 font-hand text-[2rem] leading-8">{question.question}</p>
      </div>
      <ul className="grid gap-2 sm:grid-cols-2" aria-label="Варианты ответа">
        {question.options.map((option) => {
          const state = !phase.picked
            ? "idle"
            : option === question.answer
              ? "right"
              : option === phase.picked
                ? "wrong"
                : "muted";
          const styles = {
            idle: "border-ink/20 bg-paper hover:border-ink",
            right: "border-ink bg-marker/70",
            wrong: "border-margin bg-margin/10 text-margin",
            muted: "border-ink/10 bg-paper opacity-60",
          }[state];
          return (
            <li key={option}>
              <button
                type="button"
                onClick={() => pick(option)}
                disabled={!!phase.picked}
                className={`h-full w-full rounded-md border-2 px-4 py-3 text-left transition-colors ${styles}`}
              >
                {option}
                {state === "right" && <span className="sr-only"> (верный ответ)</span>}
                {state === "wrong" && <span className="sr-only"> (ваш ответ, неверно)</span>}
              </button>
            </li>
          );
        })}
      </ul>
      {phase.picked && (
        <div className="flex items-center gap-4" role="status">
          <p className={phase.picked === question.answer ? "font-medium" : "font-medium text-margin"}>
            {phase.picked === question.answer ? "Верно!" : "Неверно."}
          </p>
          <Button onClick={next} autoFocus>
            {isLast ? "Показать результат" : "Следующий вопрос"}
          </Button>
        </div>
      )}
    </div>
  );
}
