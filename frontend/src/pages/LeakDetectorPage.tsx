import { motion } from "framer-motion";
import { Activity, AlertTriangle, Clock, Fuel } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  Button,
  Card,
  Input,
  LaneDivider,
  MoneyFigure,
  StatusBadge,
  useToast,
} from "../components/ui";
import { useAuth } from "../context/AuthContext";
import type { TranslationKeys } from "../i18n/en";
import { analyzeLeakSession, fetchLeaksSummary, type LeakAnalysis } from "../lib/api";
import { formatINR } from "../lib/format";

const TODAY_ISO = new Date().toISOString().slice(0, 10);

export function LeakDetectorPage({ t }: { t: TranslationKeys }) {
  const { accessToken } = useAuth();
  const { showToast } = useToast();

  const [onlineMin, setOnlineMin] = useState("540");
  const [activeMin, setActiveMin] = useState("390");
  const [restWait, setRestWait] = useState("100");
  const [darkWait, setDarkWait] = useState("50");
  const [travelEmpty, setTravelEmpty] = useState("0");
  const [workKm, setWorkKm] = useState("95");
  const [emptyKm, setEmptyKm] = useState("36.45");
  const [analysis, setAnalysis] = useState<LeakAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);

  const computeLocalFallback = useCallback((): LeakAnalysis => {
    const on = Math.max(0, Number(onlineMin) || 0);
    const ac = Math.max(0, Number(activeMin) || 0);
    const rw = Math.max(0, Number(restWait) || 0);
    const dw = Math.max(0, Number(darkWait) || 0);
    const tr = Math.max(0, Number(travelEmpty) || 0);
    const ek = Math.max(0, Number(emptyKm) || 0);
    const idle = Math.max(0, on - ac);
    const wait = rw + dw;
    const fuelPaise = Math.round((ek / 45) * 10500);
    const oppPaise = Math.round((idle / 60) * 10000);
    const activePct = on > 0 ? Math.round((ac / on) * 1000) / 10 : 0;
    const idlePct = on > 0 ? Math.round((idle / on) * 1000) / 10 : 0;
    const waitPct = on > 0 ? Math.round((wait / on) * 1000) / 10 : 0;
    return {
      online_minutes: on,
      active_minutes: ac,
      idle_minutes: idle,
      unpaid_waiting_minutes: wait,
      restaurant_wait_minutes: rw,
      dark_store_wait_minutes: dw,
      travel_without_order_minutes: tr,
      work_km: Number(workKm) || 0,
      empty_return_km: ek,
      active_pct: activePct,
      idle_pct: idlePct,
      waiting_pct: waitPct,
      dead_mile_fuel_cost_paise: fuelPaise,
      opportunity_cost_paise: oppPaise,
      hourly_rate_used_paise: 10000,
      hourly_rate_source: "assumed",
      insights: [
        `You were online for ${(on / 60).toFixed(1)} hours but delivering for ${(ac / 60).toFixed(1)} hours.`,
        `Waiting was ${waitPct}% of your online time (${wait} min unpaid).`,
        `Empty returns (${ek} km) cost about ₹${Math.round(fuelPaise / 100)} in fuel/energy.`,
      ],
    };
  }, [onlineMin, activeMin, restWait, darkWait, travelEmpty, workKm, emptyKm]);

  useEffect(() => {
    if (accessToken) {
      fetchLeaksSummary(accessToken)
        .then((res) => {
          if (res.analysis.online_minutes > 0) {
            setAnalysis(res.analysis);
          } else {
            setAnalysis(computeLocalFallback());
          }
        })
        .catch(() => setAnalysis(computeLocalFallback()));
    } else {
      setAnalysis(computeLocalFallback());
    }
  }, [accessToken, computeLocalFallback]);

  const handleAnalyze = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const on = Number(onlineMin) || 0;
    const ac = Number(activeMin) || 0;
    const rw = Number(restWait) || 0;
    const dw = Number(darkWait) || 0;
    const tr = Number(travelEmpty) || 0;
    const wk = Number(workKm) || 0;
    const ek = Number(emptyKm) || 0;

    if (ac + rw + dw + tr > on) {
      setError("Active, waiting, and unpaid travel minutes cannot exceed online minutes.");
      return;
    }
    if (wk > 0 && ek > wk) {
      setError("Empty return km cannot exceed total work km.");
      return;
    }

    if (accessToken) {
      try {
        const res = await analyzeLeakSession(accessToken, {
          session_date: TODAY_ISO,
          online_minutes: on,
          active_minutes: ac,
          restaurant_wait_minutes: rw,
          dark_store_wait_minutes: dw,
          travel_without_order_minutes: tr,
          work_km: wk,
          empty_return_km: ek,
          save_session: true,
        });
        setAnalysis(res.analysis);
        showToast(t.earningsPage.savedToast, "success");
        return;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Analysis failed");
        return;
      }
    }
    setAnalysis(computeLocalFallback());
    showToast(t.earningsPage.savedToast, "success");
  };

  const totalMin = Math.max(1, analysis?.online_minutes ?? 1);
  const activeW = ((analysis?.active_minutes ?? 0) / totalMin) * 100;
  const waitW = ((analysis?.unpaid_waiting_minutes ?? 0) / totalMin) * 100;
  const emptyW = Math.max(0, 100 - activeW - waitW);

  return (
    <div className="space-y-6">
      <Card size="standard">
        <h1 className="font-display text-2xl font-extrabold text-[#14213D] dark:text-white">
          {t.screens.leakDetector.title}
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          {t.screens.leakDetector.subtitle}
        </p>

        <form onSubmit={handleAnalyze} className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Input
            label={t.leakPage.onlineMins}
            type="number"
            min="0"
            value={onlineMin}
            onChange={(e) => setOnlineMin(e.target.value)}
            required
          />
          <Input
            label={t.leakPage.activeMins}
            type="number"
            min="0"
            value={activeMin}
            onChange={(e) => setActiveMin(e.target.value)}
            required
          />
          <Input
            label={t.leakPage.restWait}
            type="number"
            min="0"
            value={restWait}
            onChange={(e) => setRestWait(e.target.value)}
          />
          <Input
            label={t.leakPage.darkWait}
            type="number"
            min="0"
            value={darkWait}
            onChange={(e) => setDarkWait(e.target.value)}
          />
          <Input
            label={t.leakPage.travelEmpty}
            type="number"
            min="0"
            value={travelEmpty}
            onChange={(e) => setTravelEmpty(e.target.value)}
          />
          <Input
            label={t.expensesPage.workKm}
            type="number"
            step="0.5"
            min="0"
            value={workKm}
            onChange={(e) => setWorkKm(e.target.value)}
          />
          <Input
            label={t.leakPage.emptyReturnKm}
            type="number"
            step="0.5"
            min="0"
            value={emptyKm}
            onChange={(e) => setEmptyKm(e.target.value)}
          />
          <div className="flex items-end">
            <Button type="submit" variant="profit" className="w-full" icon={<Activity className="h-4 w-4" />}>
              {t.leakPage.analyzeBtn}
            </Button>
          </div>
        </form>

        {error && (
          <div className="mt-3 flex items-center gap-2 rounded-xl bg-[#E63946]/10 p-3 text-sm text-[#E63946]">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </Card>

      {analysis && (
        <>
          {/* Animated Road Timeline */}
          <Card size="hero">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-white">
                {t.leakPage.roadTimeline}
              </h2>
              <span className="text-xs text-slate-300">
                {analysis.active_pct}% {t.leakPage.activeLabel} · {analysis.idle_pct}% Idle
              </span>
            </div>

            <div className="mt-4 overflow-hidden rounded-xl border border-white/20 bg-slate-900/90 p-2.5">
              <div className="relative flex h-10 w-full overflow-hidden rounded-lg bg-slate-800">
                <motion.div
                  initial={false}
                  animate={{ width: `${activeW}%` }}
                  transition={{ duration: 0.4 }}
                  className="flex items-center justify-center bg-[#20C997] text-xs font-extrabold text-[#14213D]"
                >
                  {activeW > 6 ? `${analysis.active_pct}%` : ""}
                </motion.div>
                <motion.div
                  initial={false}
                  animate={{ width: `${waitW}%` }}
                  transition={{ duration: 0.4 }}
                  className="flex items-center justify-center bg-[#F4A261] text-xs font-extrabold text-[#14213D]"
                >
                  {waitW > 6 ? `${analysis.waiting_pct}%` : ""}
                </motion.div>
                <motion.div
                  initial={false}
                  animate={{ width: `${emptyW}%` }}
                  transition={{ duration: 0.4 }}
                  className="flex items-center justify-center bg-[#E63946] text-xs font-extrabold text-white"
                >
                  {emptyW > 6 ? `${Math.round(emptyW * 10) / 10}%` : ""}
                </motion.div>
              </div>
              <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-300">
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#20C997]" />
                  {t.leakPage.activeLabel} ({analysis.active_minutes}m)
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#F4A261]" />
                  {t.leakPage.waitLabel} ({analysis.unpaid_waiting_minutes}m)
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#E63946]" />
                  {t.leakPage.emptyLabel} ({analysis.travel_without_order_minutes}m)
                </span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-white/10 p-4">
                <div className="flex items-center gap-2 text-xs text-[#F4A261]">
                  <Fuel className="h-4 w-4" />
                  <span>{t.leakPage.deadMileCost}</span>
                </div>
                <MoneyFigure paise={analysis.dead_mile_fuel_cost_paise} tone="caution" size="lg" />
              </div>
              <div className="rounded-xl bg-white/10 p-4">
                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <Clock className="h-4 w-4" />
                  <span>{t.leakPage.opportunityCost}</span>
                </div>
                <MoneyFigure paise={analysis.opportunity_cost_paise} tone="inverse" size="lg" />
                <div className="mt-1 text-[11px] text-slate-300">
                  {analysis.hourly_rate_source === "historical"
                    ? t.leakPage.rateNoteHistorical
                    : t.leakPage.rateNoteAssumed}{" "}
                  ({formatINR(analysis.hourly_rate_used_paise)}/hr)
                </div>
              </div>
            </div>
          </Card>

          {/* Computed Insights */}
          <Card size="receipt">
            <h2 className="font-display text-lg font-bold">{t.leakPage.insightsTitle}</h2>
            <LaneDivider />
            <ul className="space-y-2 text-sm">
              {analysis.insights.map((msg, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <StatusBadge status="caution" label={`#${idx + 1}`} />
                  <span className="pt-0.5">{msg}</span>
                </li>
              ))}
            </ul>
          </Card>
        </>
      )}
    </div>
  );
}
