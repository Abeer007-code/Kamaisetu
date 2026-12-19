import { AnimatePresence, motion } from "framer-motion";
import { Database, RefreshCw, Scissors, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Button,
  Card,
  ChartWrapper,
  LaneDivider,
  MoneyFigure,
  Skeleton,
  StatusBadge,
  WhatIsThis,
  useToast,
} from "../components/ui";
import { ShiftTrackerCard } from "../components/ShiftTrackerCard";
import { useAuth } from "../context/AuthContext";
import type { TranslationKeys } from "../i18n/en";
import {
  clearDemoData,
  fetchDashboard,
  loadDemoData,
  type DashboardResponse,
} from "../lib/api";
import { formatDateIST, formatINR } from "../lib/format";

export function DashboardPage({ t }: { t: TranslationKeys }) {
  const { accessToken } = useAuth();
  const { showToast } = useToast();

  const [period, setPeriod] = useState<"daily" | "weekly" | "monthly">("weekly");
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tornOff, setTornOff] = useState(true);
  const [busyDemo, setBusyDemo] = useState(false);

  const load = useCallback(async () => {
    if (!accessToken) {
      setLoading(false);
      setData(null);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetchDashboard(accessToken, period);
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  }, [accessToken, period]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleLoadDemo = async () => {
    if (!accessToken) {
      showToast("Sign in first to load 60-day demo data into your account.", "warning");
      return;
    }
    setBusyDemo(true);
    try {
      await loadDemoData(accessToken);
      showToast(t.dashboardPage.demoLoadedToast, "success");
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to load demo data", "error");
    } finally {
      setBusyDemo(false);
    }
  };

  const handleClearDemo = async () => {
    if (!accessToken) return;
    setBusyDemo(true);
    try {
      await clearDemoData(accessToken);
      showToast(t.dashboardPage.demoClearedToast, "info");
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to clear demo data", "error");
    } finally {
      setBusyDemo(false);
    }
  };

  const replayReceipt = () => {
    setTornOff(false);
    setTimeout(() => setTornOff(true), 250);
  };

  return (
    <div className="space-y-6">
      {/* Top Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#14213D] dark:text-white sm:text-3xl">
            {t.screens.dashboard.title}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t.screens.dashboard.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="profit"
            size="sm"
            loading={busyDemo}
            icon={<Database className="h-4 w-4" />}
            onClick={() => void handleLoadDemo()}
          >
            {t.dashboardPage.loadDemo}
          </Button>
          {data?.has_demo_data && (
            <Button
              variant="secondary"
              size="sm"
              loading={busyDemo}
              icon={<Trash2 className="h-4 w-4 text-[#E63946]" />}
              onClick={() => void handleClearDemo()}
            >
              {t.dashboardPage.clearDemo}
            </Button>
          )}
        </div>
      </div>

      {/* Period Switcher */}
      <div className="flex gap-2">
        {(["daily", "weekly", "monthly"] as const).map((p) => (
          <Button
            key={p}
            variant={period === p ? "primary" : "secondary"}
            size="sm"
            onClick={() => setPeriod(p)}
          >
            {t.dashboardPage[p]}
          </Button>
        ))}
      </div>

      <ShiftTrackerCard t={t} lang="en" onShiftUpdated={() => void load()} />

      {!accessToken ? (
        <Card size="standard">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {t.earningsPage.localModeNotice}
          </p>
        </Card>
      ) : loading ? (
        <div className="space-y-4">
          <Skeleton className="h-44 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : error ? (
        <Card size="standard">
          <div className="flex items-center justify-between text-sm text-[#E63946]">
            <span>{error}</span>
            <Button variant="secondary" size="sm" icon={<RefreshCw className="h-4 w-4" />} onClick={() => void load()}>
              {t.common.retry}
            </Button>
          </div>
        </Card>
      ) : data ? (
        <>
          {/* Signature Receipt Tear-Off Hero */}
          <Card size="hero">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <StatusBadge
                status={data.summary.energy_source === "actual" ? "profit" : "caution"}
                label={
                  data.summary.energy_source === "actual"
                    ? t.dashboardPage.actualEnergy
                    : t.dashboardPage.estimatedEnergy
                }
              />
              <button
                type="button"
                onClick={replayReceipt}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-2.5 py-1 text-xs font-semibold text-white hover:bg-white/20"
              >
                <Scissors className="h-3.5 w-3.5" />
                <span>{t.dashboardPage.replayReceipt}</span>
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="rounded-xl bg-white/10 p-4">
                <div className="flex items-center justify-between gap-2 text-xs uppercase tracking-wide text-slate-300">
                  <span>{t.dashboardPage.gross}</span>
                  <WhatIsThis
                    term={t.simpleOnboarding.helpTerms.grossTerm}
                    plainExplanation={t.simpleOnboarding.helpTerms.grossDesc}
                    exactTerm={t.simpleOnboarding.helpTerms.grossExact}
                    buttonLabel="?"
                  />
                </div>
                <MoneyFigure paise={data.summary.gross_paise} tone="inverse" size="lg" />
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={tornOff ? "torn" : "intact"}
                  initial={{ y: -8, opacity: 0.4, rotate: -1 }}
                  animate={{ y: 0, opacity: 1, rotate: 0 }}
                  transition={{ duration: 0.28 }}
                  className="rounded-xl border border-dashed border-[#F4A261]/60 bg-[#F4A261]/15 p-4"
                >
                  <div className="text-xs uppercase tracking-wide text-[#F4A261]">
                    - {t.dashboardPage.expenses} ({data.summary.expense_pct}%)
                  </div>
                  <MoneyFigure
                    paise={data.summary.total_expenses_paise}
                    tone="caution"
                    size="lg"
                  />
                </motion.div>
              </AnimatePresence>

              <motion.div
                key={`profit-${data.summary.operating_profit_paise}-${tornOff}`}
                initial={{ scale: 0.94, opacity: 0.5 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.25 }}
                className="rounded-xl bg-[#20C997]/20 p-4 ring-1 ring-[#20C997]/40"
              >
                <div className="text-xs uppercase tracking-wide text-[#20C997]">
                  = {t.dashboardPage.profit}
                </div>
                <MoneyFigure
                  paise={data.summary.operating_profit_paise}
                  tone={data.summary.operating_profit_paise >= 0 ? "profit" : "loss"}
                  size="xl"
                />
              </motion.div>
            </div>
          </Card>

          {/* Secondary Metrics */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Card size="metric">
              <div className="text-xs font-semibold text-slate-500">{t.dashboardPage.netHourly}</div>
              <div className="font-display mt-1 text-2xl font-bold">
                {data.summary.net_hourly_paise !== null
                  ? `${formatINR(data.summary.net_hourly_paise)}/hr`
                  : "—"}
              </div>
            </Card>
            <Card size="metric">
              <div className="text-xs font-semibold text-slate-500">{t.dashboardPage.expensePct}</div>
              <div className="font-display mt-1 text-2xl font-bold">{data.summary.expense_pct}%</div>
            </Card>
            <Card size="metric">
              <div className="text-xs font-semibold text-slate-500">{t.dashboardPage.idleTime}</div>
              <div className="font-display mt-1 text-2xl font-bold">
                {(data.idle_minutes / 60).toFixed(1)}h
              </div>
            </Card>
            <Card size="metric">
              <div className="text-xs font-semibold text-slate-500">
                {t.dashboardPage.bestPlatform}
              </div>
              <div className="font-display mt-1 text-xl font-bold uppercase">
                {data.best_platform ? data.best_platform.platform_slug : "—"}
              </div>
            </Card>
          </div>

          <p className="text-xs text-slate-500">{t.dashboardPage.estimateNote}</p>

          {/* Recharts View */}
          <ChartWrapper
            title={t.dashboardPage.chartTitle}
            isEmpty={data.chart_series.every((c) => c.gross_rupees === 0 && c.expenses_rupees === 0)}
            emptyTitle={t.common.emptyTitle}
            emptyDescription={t.common.emptyDesc}
          >
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.chart_series}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                  <XAxis dataKey="label" fontSize={11} />
                  <YAxis fontSize={11} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="gross_rupees" name={t.dashboardPage.gross} fill="#14213D" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="expenses_rupees" name={t.dashboardPage.expenses} fill="#F4A261" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="profit_rupees" name={t.dashboardPage.profit} fill="#20C997" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartWrapper>

          {/* In-App Daily Profit Card */}
          <Card size="receipt">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl font-bold">
                {t.dashboardPage.dailyCardTitle} · {formatDateIST(data.daily_card.date)}
              </h2>
              <StatusBadge status="neutral" label="In-App Summary" />
            </div>
            <LaneDivider />
            <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
              <div>
                <div className="text-xs text-slate-500">{t.dashboardPage.gross}</div>
                <div className="font-bold">{formatINR(data.daily_card.summary.gross_paise)}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500">{t.expensesPage.fuel}</div>
                <div className="font-bold">{formatINR(data.daily_card.summary.energy_paise)}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500">{t.expensesPage.maintenance}</div>
                <div className="font-bold">{formatINR(data.daily_card.summary.maintenance_paise)}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500">{t.expensesPage.data}</div>
                <div className="font-bold">{formatINR(data.daily_card.summary.data_paise)}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500">{t.expensesPage.other}</div>
                <div className="font-bold">{formatINR(data.daily_card.summary.other_expenses_paise)}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500">{t.dashboardPage.profit}</div>
                <div className="font-bold text-[#20C997]">
                  {formatINR(data.daily_card.summary.operating_profit_paise)}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">{t.dashboardPage.netHourly}</div>
                <div className="font-bold">
                  {data.daily_card.summary.net_hourly_paise !== null
                    ? `${formatINR(data.daily_card.summary.net_hourly_paise)}/hr`
                    : "—"}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">{t.dashboardPage.idleTime}</div>
                <div className="font-bold">{(data.daily_card.idle_minutes / 60).toFixed(1)}h</div>
              </div>
            </div>
            <p className="mt-4 text-xs text-slate-500">
              {data.daily_card.whatsapp_status.detail}
            </p>
          </Card>
        </>
      ) : null}
    </div>
  );
}
