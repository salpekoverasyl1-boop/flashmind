import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { QuizSession } from "@/components/QuizSession";

export const metadata: Metadata = { title: "Тест" };

export default function QuizPage() {
  return (
    <PageShell
      title="Тест по колоде"
      lead="Проверьте себя перед экзаменом: четыре варианта ответа, один верный. Неверные варианты берутся из той же колоды."
    >
      <QuizSession />
    </PageShell>
  );
}
