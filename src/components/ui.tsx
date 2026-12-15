import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "ghost" | "danger";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-ink text-paper hover:bg-[#2a3d66] disabled:bg-graphite",
  ghost: "border border-ink/25 text-ink hover:border-ink hover:bg-paper",
  danger: "border border-margin/40 text-margin hover:bg-margin hover:text-paper",
};

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      type="button"
      className={`rounded-md px-3.5 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  );
}

export const inputClass =
  "w-full rounded-md border border-ink/20 bg-paper px-3 py-2 text-[15px] text-ink placeholder:text-graphite/70 focus:border-ink focus:outline-none aria-[invalid=true]:border-margin";

/** Сообщение об ошибке ввода; связывается с полем через aria-describedby. */
export function FieldError({ id, message }: { id: string; message: string | null }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1.5 text-sm text-margin">
      {message}
    </p>
  );
}

export function Notice({ children }: { children: ReactNode }) {
  return <p className="rounded-md bg-marker/40 px-3 py-2 text-sm text-ink">{children}</p>;
}

/** Крупная цифра с подписью для сводок. Используется внутри <dl>. */
export function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="border-l-2 border-rule pl-3">
      <dt className="text-sm text-graphite">{label}</dt>
      <dd className="text-3xl font-black">{value}</dd>
    </div>
  );
}
