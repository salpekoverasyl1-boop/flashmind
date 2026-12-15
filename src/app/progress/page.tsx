import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";
import { ProgressOverview } from "@/components/ProgressOverview";

export const metadata: Metadata = { title: "Прогресс" };

export default function ProgressPage() {
  return (
    <PageShell title="Прогресс" lead="Серия дней без пропусков, календарь занятий и то, насколько выучена каждая колода.">
      <ProgressOverview />
    </PageShell>
  );
}
