import { Button } from "./ui";

/** Состояние загрузки данных с сервера: спиннер-текст или ошибка с повтором. */
export function LoadState({
  status,
  error,
  onRetry,
}: {
  status: "loading" | "error";
  error?: string | null;
  onRetry: () => void;
}) {
  if (status === "loading") {
    return (
      <p className="text-graphite" role="status">
        Загружаю ваши колоды…
      </p>
    );
  }
  return (
    <div role="alert" className="flex flex-col items-start gap-3 rounded-md bg-paper p-4">
      <p className="text-margin">{error ?? "Не удалось загрузить данные."}</p>
      <Button variant="ghost" onClick={onRetry}>
        Повторить
      </Button>
    </div>
  );
}
