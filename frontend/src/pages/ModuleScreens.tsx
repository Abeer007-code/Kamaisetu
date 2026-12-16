import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";
import type { TranslationKeys } from "../i18n/en";
import { fetchHealth, type HealthResponse } from "../lib/api";
import {
  Button,
  Card,
  EmptyState,
  LaneDivider,
  MoneyFigure,
  StatusBadge,
} from "../components/ui";

export function LandingScreen({ t }: { t: TranslationKeys }) {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const checkApi = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setHealth(await fetchHealth());
    } catch (err) {
      setHealth(null);
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void checkApi();
  }, [checkApi]);

  return (
    <div className="space-y-6">
      <Card size="hero">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <StatusBadge status="profit" label={t.brand.tagline} />
          <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-semibold text-slate-200">
            {t.common.demoBadge}
          </span>
        </div>
        <h1 className="font-display mt-3 text-2xl font-extrabold sm:text-4xl">
          {t.screens.landing.title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-200 sm:text-base">
          {t.screens.landing.subtitle}
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 rounded-xl bg-white/10 p-4 sm:grid-cols-2">
          <div>
            <div className="text-xs uppercase tracking-wide text-slate-300">Gross Payout</div>
            <MoneyFigure paise={95000} tone="inverse" size="lg" />
          </div>
          <div>
            <div className="text-xs uppercase tracking-wide text-[#20C997]">Real Take-Home</div>
            <MoneyFigure paise={68000} tone="profit" size="lg" />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <Link to="/order-check">
            <Button variant="profit" icon={<ArrowRight className="h-4 w-4" />}>
              {t.screens.landing.ctaOrderCheck}
            </Button>
          </Link>
          <Link to="/dashboard">
            <Button variant="secondary">{t.screens.landing.ctaDashboard}</Button>
          </Link>
        </div>
      </Card>

      <Card size="standard">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            {loading ? (
              <Activity className="h-6 w-6 animate-pulse text-[#F4A261]" />
            ) : health ? (
              <CheckCircle2 className="h-6 w-6 text-[#20C997]" />
            ) : (
              <AlertCircle className="h-6 w-6 text-[#E63946]" />
            )}
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                {t.health.heading}
              </div>
              <div className="text-lg font-bold">
                {loading
                  ? t.health.checking
                  : health
                    ? t.health.connected
                    : t.health.disconnected}
              </div>
            </div>
          </div>
          <Button
            variant="primary"
            size="sm"
            loading={loading}
            icon={<RefreshCw className="h-4 w-4" />}
            onClick={() => void checkApi()}
          >
            {t.health.retry}
          </Button>
        </div>
        {error && (
          <div className="mt-3 rounded-xl bg-[#E63946]/10 p-3 text-xs text-[#E63946]">{error}</div>
        )}
      </Card>
    </div>
  );
}

export function ModulePlaceholderScreen({
  title,
  subtitle,
  emptyTitle,
  emptyDesc,
  actionLabel,
  actionTo,
}: {
  title: string;
  subtitle: string;
  emptyTitle: string;
  emptyDesc: string;
  actionLabel: string;
  actionTo?: string;
}) {
  return (
    <div className="space-y-5">
      <Card size="receipt">
        <h1 className="font-display text-2xl font-extrabold text-[#14213D] dark:text-white sm:text-3xl">
          {title}
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{subtitle}</p>
        <LaneDivider />
        <EmptyState
          title={emptyTitle}
          description={emptyDesc}
          action={
            actionTo ? (
              <Link to={actionTo}>
                <Button variant="primary">{actionLabel}</Button>
              </Link>
            ) : undefined
          }
        />
      </Card>
    </div>
  );
}
