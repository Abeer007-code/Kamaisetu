import { AlertTriangle, CheckCircle2, Info, XCircle } from "lucide-react";

type StatusKind = "profit" | "caution" | "loss" | "neutral";

const statusStyles: Record<StatusKind, { bg: string; icon: typeof CheckCircle2 }> = {
  profit: {
    bg: "bg-[#20C997]/15 text-[#0e7a5a] dark:text-[#20C997] border-[#20C997]/40",
    icon: CheckCircle2,
  },
  caution: {
    bg: "bg-[#F4A261]/20 text-[#9a4d0e] dark:text-[#F4A261] border-[#F4A261]/40",
    icon: AlertTriangle,
  },
  loss: {
    bg: "bg-[#E63946]/15 text-[#b51d29] dark:text-[#ff6b76] border-[#E63946]/40",
    icon: XCircle,
  },
  neutral: {
    bg: "bg-slate-200/70 text-[#14213D] dark:bg-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-700",
    icon: Info,
  },
};

export function StatusBadge({
  status,
  label,
}: {
  status: StatusKind;
  label: string;
}) {
  const { bg, icon: Icon } = statusStyles[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold ${bg}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
