import { Inbox } from "lucide-react";
import type { ReactNode } from "react";

export function EmptyState({
  title,
  description,
  icon,
  action,
}: {
  title: string;
  description: string;
  icon?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-10 text-center dark:border-slate-700 dark:bg-slate-900/50">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#14213D]/10 text-[#14213D] dark:bg-white/10 dark:text-[#20C997]">
        {icon || <Inbox className="h-6 w-6" />}
      </div>
      <h3 className="font-display text-lg font-bold text-[#14213D] dark:text-white">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-slate-600 dark:text-slate-400">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
