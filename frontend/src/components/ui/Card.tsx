import type { ReactNode } from "react";

type CardSize = "hero" | "standard" | "receipt" | "metric";

const sizeClasses: Record<CardSize, string> = {
  hero: "rounded-2xl bg-[#14213D] text-white p-5 sm:p-7 shadow-lg border border-white/10",
  standard:
    "rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm",
  receipt:
    "rounded-2xl bg-white dark:bg-slate-900 border-2 border-dashed border-slate-300 dark:border-slate-700 p-5 shadow-sm",
  metric:
    "rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm",
};

export function Card({
  size = "standard",
  className = "",
  children,
}: {
  size?: CardSize;
  className?: string;
  children: ReactNode;
}) {
  return <div className={`${sizeClasses[size]} ${className}`}>{children}</div>;
}

export function LaneDivider({ className = "" }: { className?: string }) {
  return <div className={`lane-divider my-4 ${className}`} role="separator" />;
}
