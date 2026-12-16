import { AlertCircle } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "./Button";
import { Card } from "./Card";
import { EmptyState } from "./EmptyState";
import { Skeleton } from "./Skeleton";

export function ChartWrapper({
  title,
  subtitle,
  loading = false,
  error = null,
  isEmpty = false,
  emptyTitle = "No chart data",
  emptyDescription = "Add records to view this chart.",
  onRetry,
  retryLabel = "Retry",
  badge,
  children,
}: {
  title: string;
  subtitle?: string;
  loading?: boolean;
  error?: string | null;
  isEmpty?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  onRetry?: () => void;
  retryLabel?: string;
  badge?: ReactNode;
  children: ReactNode;
}) {
  return (
    <Card size="standard">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="font-display text-lg font-bold text-[#14213D] dark:text-white">{title}</h3>
          {subtitle && (
            <p className="text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
          )}
        </div>
        {badge}
      </div>

      {loading ? (
        <div className="space-y-3 py-4">
          <Skeleton className="h-44 w-full" />
          <div className="flex gap-3">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-4 w-1/3" />
          </div>
        </div>
      ) : error ? (
        <div className="flex flex-col items-center gap-3 rounded-xl bg-[#E63946]/10 p-6 text-center text-sm text-[#E63946]">
          <AlertCircle className="h-6 w-6" />
          <span>{error}</span>
          {onRetry && (
            <Button variant="secondary" size="sm" onClick={onRetry}>
              {retryLabel}
            </Button>
          )}
        </div>
      ) : isEmpty ? (
        <EmptyState title={emptyTitle} description={emptyDescription} />
      ) : (
        <div className="w-full">{children}</div>
      )}
    </Card>
  );
}
