import { formatINR } from "../../lib/format";

type Tone = "default" | "profit" | "loss" | "caution" | "inverse";
type FigureSize = "sm" | "md" | "lg" | "xl";

const toneClasses: Record<Tone, string> = {
  default: "text-[#14213D] dark:text-white",
  profit: "text-[#12946d] dark:text-[#20C997]",
  loss: "text-[#E63946]",
  caution: "text-[#d97706] dark:text-[#F4A261]",
  inverse: "text-white",
};

const sizeClasses: Record<FigureSize, string> = {
  sm: "text-lg font-bold",
  md: "text-2xl font-bold",
  lg: "text-3xl sm:text-4xl font-extrabold",
  xl: "text-4xl sm:text-5xl font-extrabold",
};

export function MoneyFigure({
  paise,
  showDecimals = false,
  tone = "default",
  size = "md",
  label,
}: {
  paise: number;
  showDecimals?: boolean;
  tone?: Tone;
  size?: FigureSize;
  label?: string;
}) {
  return (
    <div>
      {label && (
        <div className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {label}
        </div>
      )}
      <div
        className={`font-display tabular-nums leading-tight ${toneClasses[tone]} ${sizeClasses[size]}`}
      >
        {formatINR(paise, showDecimals)}
      </div>
    </div>
  );
}
