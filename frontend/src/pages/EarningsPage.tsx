import { motion } from "framer-motion";
import {
  AlertTriangle,
  Camera,
  Copy,
  Edit3,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import {
  Button,
  Card,
  EmptyState,
  Input,
  LaneDivider,
  MoneyFigure,
  Select,
  StatusBadge,
  useToast,
} from "../components/ui";
import { useAuth } from "../context/AuthContext";
import type { TranslationKeys } from "../i18n/en";
import {
  confirmOcrScreenshot,
  createEarning,
  deleteEarning,
  duplicateEarning,
  fetchEarningsSummary,
  updateEarning,
  uploadOcrScreenshot,
  type EarningRecord,
  type EarningSource,
  type PlatformSlug,
} from "../lib/api";
import { formatDateIST, formatINR } from "../lib/format";

const PLATFORMS: Array<{ slug: PlatformSlug; name: string }> = [
  { slug: "zomato", name: "Zomato" },
  { slug: "swiggy", name: "Swiggy" },
  { slug: "blinkit", name: "Blinkit" },
  { slug: "zepto", name: "Zepto" },
  { slug: "rapido", name: "Rapido" },
  { slug: "independent", name: "Independent" },
];

const TODAY_ISO = new Date().toISOString().slice(0, 10);

interface ReviewState {
  screenshotId: string;
  previewUrl: string;
  isDuplicate: boolean;
  duplicateReasons: string[];
  platform_slug: PlatformSlug;
  record_date: string;
  gross_rupees: string;
  incentives_rupees: string;
  bonuses_rupees: string;
  completed_orders: string;
  confidence: Record<string, number>;
  wasEdited: boolean;
  keepImage: boolean;
}

export function EarningsPage({ t }: { t: TranslationKeys }) {
  const { accessToken } = useAuth();
  const { showToast } = useToast();

  const [records, setRecords] = useState<EarningRecord[]>([]);
  const [filterPlatform, setFilterPlatform] = useState<string>("all");
  const [filterSource, setFilterSource] = useState<string>("all");
  const [scanning, setScanning] = useState(false);
  const [review, setReview] = useState<ReviewState | null>(null);
  const [lastDeleted, setLastDeleted] = useState<EarningRecord | null>(null);

  // Manual / Edit form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [platform, setPlatform] = useState<PlatformSlug>("zomato");
  const [recordDate, setRecordDate] = useState(TODAY_ISO);
  const [grossRupees, setGrossRupees] = useState("");
  const [incentivesRupees, setIncentivesRupees] = useState("0");
  const [bonusesRupees, setBonusesRupees] = useState("0");
  const [orders, setOrders] = useState("0");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadRecords = useCallback(async () => {
    if (accessToken) {
      try {
        const res = await fetchEarningsSummary(accessToken, "all", "all");
        setRecords(res.records);
        return;
      } catch {
        // fall back to local
      }
    }
    try {
      const saved = localStorage.getItem("kamaisetu_earnings");
      if (saved) setRecords(JSON.parse(saved) as EarningRecord[]);
    } catch {
      // ignore
    }
  }, [accessToken]);

  useEffect(() => {
    void loadRecords();
  }, [loadRecords]);

  const persistLocal = (next: EarningRecord[]) => {
    setRecords(next);
    try {
      localStorage.setItem("kamaisetu_earnings", JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      showToast("File must be under 8 MB", "error");
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setScanning(true);

    try {
      if (accessToken) {
        const res = await uploadOcrScreenshot(accessToken, file);
        setReview({
          screenshotId: res.screenshot_id,
          previewUrl,
          isDuplicate: res.is_duplicate,
          duplicateReasons: res.duplicate_reasons,
          platform_slug: res.extracted.platform_slug,
          record_date: res.extracted.record_date,
          gross_rupees: String(Math.round(res.extracted.gross_paise / 100)),
          incentives_rupees: String(Math.round(res.extracted.incentives_paise / 100)),
          bonuses_rupees: String(Math.round(res.extracted.bonuses_paise / 100)),
          completed_orders: String(res.extracted.completed_orders),
          confidence: res.extracted.confidence,
          wasEdited: false,
          keepImage: false,
        });
      } else {
        // Local preview when not signed in
        const dup = records.some((r) => r.notes.includes(file.name));
        setReview({
          screenshotId: `local-${Date.now()}`,
          previewUrl,
          isDuplicate: dup,
          duplicateReasons: dup ? ["filename"] : [],
          platform_slug: "zomato",
          record_date: TODAY_ISO,
          gross_rupees: "",
          incentives_rupees: "0",
          bonuses_rupees: "0",
          completed_orders: "0",
          confidence: { platform_slug: 0.4, record_date: 0.5, gross_paise: 0.2 },
          wasEdited: false,
          keepImage: false,
        });
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : "OCR upload failed", "error");
      URL.revokeObjectURL(previewUrl);
    } finally {
      setScanning(false);
      e.target.value = "";
    }
  };

  const handleConfirmOcr = async (e: FormEvent) => {
    e.preventDefault();
    if (!review) return;
    const grossPaise = Math.round((Number(review.gross_rupees) || 0) * 100);
    const incPaise = Math.round((Number(review.incentives_rupees) || 0) * 100);
    const bonPaise = Math.round((Number(review.bonuses_rupees) || 0) * 100);

    if (grossPaise <= 0) {
      showToast("Enter a valid gross payout amount.", "error");
      return;
    }

    try {
      if (accessToken) {
        const res = await confirmOcrScreenshot(accessToken, {
          screenshot_id: review.screenshotId,
          platform_slug: review.platform_slug,
          record_date: review.record_date,
          gross_paise: grossPaise,
          incentives_paise: incPaise,
          bonuses_paise: bonPaise,
          other_payout_paise: 0,
          completed_orders: Number(review.completed_orders) || 0,
          notes: "",
          was_edited: review.wasEdited,
          keep_image: review.keepImage,
        });
        setRecords((prev) => [res.record, ...prev]);
      } else {
        const rec: EarningRecord = {
          id: `local-${Date.now()}`,
          platform_slug: review.platform_slug,
          record_date: review.record_date,
          gross_paise: grossPaise,
          incentives_paise: incPaise,
          bonuses_paise: bonPaise,
          other_payout_paise: 0,
          completed_orders: Number(review.completed_orders) || 0,
          source: review.wasEdited ? "edited" : "ocr",
          notes: "",
        };
        persistLocal([rec, ...records]);
      }
      URL.revokeObjectURL(review.previewUrl);
      setReview(null);
      showToast(t.earningsPage.savedToast, "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to save OCR payout", "error");
    }
  };

  const handleManualSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const grossPaise = Math.round((Number(grossRupees) || 0) * 100);
    const incPaise = Math.round((Number(incentivesRupees) || 0) * 100);
    const bonPaise = Math.round((Number(bonusesRupees) || 0) * 100);
    if (grossPaise <= 0 || incPaise > grossPaise || bonPaise > grossPaise) {
      showToast("Check payout, incentive, and bonus amounts.", "error");
      return;
    }

    setSubmitting(true);
    try {
      if (editingId) {
        if (accessToken) {
          const res = await updateEarning(accessToken, editingId, {
            platform_slug: platform,
            record_date: recordDate,
            gross_paise: grossPaise,
            incentives_paise: incPaise,
            bonuses_paise: bonPaise,
            other_payout_paise: 0,
            completed_orders: Number(orders) || 0,
            notes,
          });
          setRecords((prev) => prev.map((r) => (r.id === editingId ? res.record : r)));
        } else {
          persistLocal(
            records.map((r) =>
              r.id === editingId
                ? {
                    ...r,
                    platform_slug: platform,
                    record_date: recordDate,
                    gross_paise: grossPaise,
                    incentives_paise: incPaise,
                    bonuses_paise: bonPaise,
                    completed_orders: Number(orders) || 0,
                    source: "edited",
                    notes,
                  }
                : r
            )
          );
        }
        setEditingId(null);
      } else {
        if (accessToken) {
          const res = await createEarning(accessToken, {
            platform_slug: platform,
            record_date: recordDate,
            gross_paise: grossPaise,
            incentives_paise: incPaise,
            bonuses_paise: bonPaise,
            other_payout_paise: 0,
            completed_orders: Number(orders) || 0,
            source: "manual",
            notes,
          });
          setRecords((prev) => [res.record, ...prev]);
        } else {
          const rec: EarningRecord = {
            id: `local-${Date.now()}`,
            platform_slug: platform,
            record_date: recordDate,
            gross_paise: grossPaise,
            incentives_paise: incPaise,
            bonuses_paise: bonPaise,
            other_payout_paise: 0,
            completed_orders: Number(orders) || 0,
            source: "manual",
            notes,
          };
          persistLocal([rec, ...records]);
        }
      }
      setGrossRupees("");
      setIncentivesRupees("0");
      setBonusesRupees("0");
      setOrders("0");
      setNotes("");
      showToast(t.earningsPage.savedToast, "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to save", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (rec: EarningRecord) => {
    setLastDeleted(rec);
    if (accessToken) {
      try {
        await deleteEarning(accessToken, rec.id);
      } catch {
        // ignore
      }
    }
    persistLocal(records.filter((r) => r.id !== rec.id));
    showToast(t.earningsPage.deletedToast, "warning");
  };

  const handleUndoDelete = async () => {
    if (!lastDeleted) return;
    const rec = lastDeleted;
    setLastDeleted(null);
    if (accessToken) {
      try {
        const res = await createEarning(accessToken, {
          platform_slug: rec.platform_slug,
          record_date: rec.record_date,
          gross_paise: rec.gross_paise,
          incentives_paise: rec.incentives_paise,
          bonuses_paise: rec.bonuses_paise,
          other_payout_paise: rec.other_payout_paise,
          completed_orders: rec.completed_orders,
          source: rec.source,
          notes: rec.notes,
        });
        setRecords((prev) => [res.record, ...prev]);
        return;
      } catch {
        // fallback
      }
    }
    persistLocal([rec, ...records]);
  };

  const handleDuplicate = async (rec: EarningRecord) => {
    if (accessToken) {
      try {
        const res = await duplicateEarning(accessToken, rec.id);
        setRecords((prev) => [res.record, ...prev]);
        showToast(t.earningsPage.savedToast, "success");
        return;
      } catch {
        // fallback
      }
    }
    persistLocal([
      { ...rec, id: `local-${Date.now()}`, source: "manual" },
      ...records,
    ]);
    showToast(t.earningsPage.savedToast, "success");
  };

  const filtered = useMemo(
    () =>
      records.filter(
        (r) =>
          (filterPlatform === "all" || r.platform_slug === filterPlatform) &&
          (filterSource === "all" || r.source === filterSource)
      ),
    [records, filterPlatform, filterSource]
  );

  const totals = useMemo(() => {
    const now = new Date();
    const todayStr = now.toISOString().slice(0, 10);
    const monthPrefix = todayStr.slice(0, 7);
    const weekCutoff = new Date(now);
    weekCutoff.setDate(now.getDate() - 6);
    let daily = 0;
    let weekly = 0;
    let monthly = 0;
    const byPlatform: Record<string, number> = {};

    for (const r of filtered) {
      byPlatform[r.platform_slug] = (byPlatform[r.platform_slug] || 0) + r.gross_paise;
      if (r.record_date === todayStr) daily += r.gross_paise;
      if (r.record_date.startsWith(monthPrefix)) monthly += r.gross_paise;
      const d = new Date(r.record_date);
      if (!Number.isNaN(d.getTime()) && d >= weekCutoff) weekly += r.gross_paise;
    }
    return { daily, weekly, monthly, byPlatform };
  }, [filtered]);

  const sourceLabel = (s: EarningSource) =>
    s === "ocr"
      ? t.earningsPage.sourceOcr
      : s === "edited"
        ? t.earningsPage.sourceEdited
        : t.earningsPage.sourceManual;

  const isLowConf = (key: string) => (review?.confidence[key] ?? 1) < 0.65;

  return (
    <div className="space-y-6">
      {!accessToken && (
        <div className="rounded-xl border border-[#F4A261]/50 bg-[#F4A261]/15 p-3 text-xs font-medium text-[#14213D] dark:text-slate-100">
          {t.earningsPage.localModeNotice}
        </div>
      )}

      {/* Totals Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card size="metric">
          <MoneyFigure paise={totals.daily} tone="profit" size="lg" label={t.earningsPage.dailyTotal} />
        </Card>
        <Card size="metric">
          <MoneyFigure paise={totals.weekly} tone="default" size="lg" label={t.earningsPage.weeklyTotal} />
        </Card>
        <Card size="metric">
          <MoneyFigure paise={totals.monthly} tone="default" size="lg" label={t.earningsPage.monthlyTotal} />
        </Card>
      </div>

      {/* OCR Screenshot Upload */}
      <Card size="standard">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display flex items-center gap-2 text-xl font-bold">
              <Camera className="h-5 w-5 text-[#20C997]" />
              <span>{t.earningsPage.uploadTitle}</span>
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {t.earningsPage.uploadHint}
            </p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#14213D] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1e325c] dark:bg-[#20C997] dark:text-[#14213D]">
            <Upload className="h-4 w-4" />
            <span>{t.earningsPage.chooseFile}</span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
        </div>

        {scanning && (
          <div className="relative mt-4 overflow-hidden rounded-xl border border-[#20C997] bg-slate-900/90 p-8 text-center text-white">
            <motion.div
              animate={{ y: [0, 90, 0] }}
              transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
              className="pointer-events-none absolute inset-x-0 top-2 h-1 bg-gradient-to-r from-transparent via-[#20C997] to-transparent shadow-[0_0_12px_#20C997]"
            />
            <p className="font-semibold text-[#20C997]">{t.earningsPage.scanning}</p>
          </div>
        )}

        {review && !scanning && (
          <div className="mt-5 space-y-4">
            {review.isDuplicate && (
              <div className="flex items-center gap-2 rounded-xl border border-[#E63946]/40 bg-[#E63946]/10 p-3 text-sm font-semibold text-[#E63946]">
                <AlertTriangle className="h-5 w-5 shrink-0" />
                <span>
                  {t.earningsPage.duplicateWarning} ({review.duplicateReasons.join(", ")})
                </span>
              </div>
            )}

            <div className="rounded-xl bg-[#F4A261]/15 p-3 text-xs font-semibold text-[#9a4d0e] dark:text-[#F4A261]">
              {t.earningsPage.lowConfHint}
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
                <img
                  src={review.previewUrl}
                  alt="Uploaded payout screenshot"
                  className="max-h-96 w-full object-contain"
                />
              </div>

              <form onSubmit={handleConfirmOcr} className="space-y-3">
                <div className={isLowConf("platform_slug") ? "rounded-xl ring-2 ring-[#F4A261] p-1" : ""}>
                  <Select
                    label={`${t.earningsPage.platform} (${Math.round((review.confidence.platform_slug ?? 0.5) * 100)}%)`}
                    value={review.platform_slug}
                    onChange={(e) =>
                      setReview({
                        ...review,
                        platform_slug: e.target.value as PlatformSlug,
                        wasEdited: true,
                      })
                    }
                  >
                    {PLATFORMS.map((p) => (
                      <option key={p.slug} value={p.slug}>
                        {p.name}
                      </option>
                    ))}
                  </Select>
                </div>

                <div className={isLowConf("record_date") ? "rounded-xl ring-2 ring-[#F4A261] p-1" : ""}>
                  <Input
                    label={`${t.earningsPage.date} (${Math.round((review.confidence.record_date ?? 0.5) * 100)}%)`}
                    type="date"
                    value={review.record_date}
                    onChange={(e) =>
                      setReview({ ...review, record_date: e.target.value, wasEdited: true })
                    }
                    required
                  />
                </div>

                <div className={isLowConf("gross_paise") ? "rounded-xl ring-2 ring-[#F4A261] p-1" : ""}>
                  <Input
                    label={`${t.earningsPage.gross} (${Math.round((review.confidence.gross_paise ?? 0.5) * 100)}%)`}
                    type="number"
                    min="1"
                    value={review.gross_rupees}
                    onChange={(e) =>
                      setReview({ ...review, gross_rupees: e.target.value, wasEdited: true })
                    }
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Input
                    label={t.earningsPage.incentives}
                    type="number"
                    min="0"
                    value={review.incentives_rupees}
                    onChange={(e) =>
                      setReview({ ...review, incentives_rupees: e.target.value, wasEdited: true })
                    }
                  />
                  <Input
                    label={t.earningsPage.orders}
                    type="number"
                    min="0"
                    value={review.completed_orders}
                    onChange={(e) =>
                      setReview({ ...review, completed_orders: e.target.value, wasEdited: true })
                    }
                  />
                </div>

                <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={review.keepImage}
                    onChange={(e) => setReview({ ...review, keepImage: e.target.checked })}
                  />
                  <span>{t.earningsPage.keepImage}</span>
                </label>

                <div className="flex flex-wrap gap-2 pt-2">
                  <Button type="submit" variant="profit">
                    {t.earningsPage.confirmSave}
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => {
                      URL.revokeObjectURL(review.previewUrl);
                      setReview(null);
                    }}
                  >
                    {t.earningsPage.cancelReview}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}
      </Card>

      {/* Manual Entry / Edit */}
      <Card size="standard">
        <h2 className="font-display text-xl font-bold">{t.earningsPage.manualTitle}</h2>
        <form onSubmit={handleManualSubmit} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Select
            label={t.earningsPage.platform}
            value={platform}
            onChange={(e) => setPlatform(e.target.value as PlatformSlug)}
          >
            {PLATFORMS.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.name}
              </option>
            ))}
          </Select>
          <Input
            label={t.earningsPage.date}
            type="date"
            value={recordDate}
            onChange={(e) => setRecordDate(e.target.value)}
            required
          />
          <Input
            label={t.earningsPage.gross}
            type="number"
            min="1"
            value={grossRupees}
            onChange={(e) => setGrossRupees(e.target.value)}
            required
          />
          <Input
            label={t.earningsPage.incentives}
            type="number"
            min="0"
            value={incentivesRupees}
            onChange={(e) => setIncentivesRupees(e.target.value)}
          />
          <Input
            label={t.earningsPage.bonuses}
            type="number"
            min="0"
            value={bonusesRupees}
            onChange={(e) => setBonusesRupees(e.target.value)}
          />
          <Input
            label={t.earningsPage.orders}
            type="number"
            min="0"
            value={orders}
            onChange={(e) => setOrders(e.target.value)}
          />
          <div className="sm:col-span-3 flex flex-wrap gap-2">
            <Button type="submit" variant="primary" loading={submitting} icon={<Plus className="h-4 w-4" />}>
              {editingId ? t.earningsPage.updateManual : t.earningsPage.saveManual}
            </Button>
            {editingId && (
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setEditingId(null);
                  setGrossRupees("");
                }}
              >
                {t.earningsPage.cancelReview}
              </Button>
            )}
          </div>
        </form>
      </Card>

      {/* Platform Breakdown */}
      {Object.keys(totals.byPlatform).length > 0 && (
        <Card size="standard">
          <h3 className="font-display text-lg font-bold">{t.earningsPage.platformBreakdown}</h3>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {Object.entries(totals.byPlatform).map(([slug, paise]) => (
              <div key={slug} className="rounded-xl bg-[#F4F6F8] p-3 dark:bg-slate-800">
                <div className="text-xs font-semibold uppercase text-slate-500">{slug}</div>
                <div className="font-display text-lg font-bold text-[#14213D] dark:text-white">
                  {formatINR(paise)}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Undo Banner */}
      {lastDeleted && (
        <div className="flex items-center justify-between rounded-xl border border-[#F4A261] bg-[#F4A261]/15 px-4 py-2.5 text-sm">
          <span>
            {t.earningsPage.deletedToast} ({lastDeleted.platform_slug} · {formatINR(lastDeleted.gross_paise)})
          </span>
          <Button variant="secondary" size="sm" icon={<RotateCcw className="h-3.5 w-3.5" />} onClick={() => void handleUndoDelete()}>
            {t.earningsPage.undoBtn}
          </Button>
        </div>
      )}

      {/* History & Filters */}
      <Card size="receipt">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold">{t.earningsPage.historyTitle}</h2>
          <div className="flex flex-wrap gap-2">
            <select
              value={filterPlatform}
              onChange={(e) => setFilterPlatform(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="all">{t.earningsPage.filterPlatform}</option>
              {PLATFORMS.map((p) => (
                <option key={p.slug} value={p.slug}>
                  {p.name}
                </option>
              ))}
            </select>
            <select
              value={filterSource}
              onChange={(e) => setFilterSource(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="all">{t.earningsPage.filterSource}</option>
              <option value="ocr">{t.earningsPage.sourceOcr}</option>
              <option value="manual">{t.earningsPage.sourceManual}</option>
              <option value="edited">{t.earningsPage.sourceEdited}</option>
            </select>
          </div>
        </div>

        <LaneDivider />

        {filtered.length === 0 ? (
          <EmptyState title={t.common.emptyTitle} description={t.common.emptyDesc} />
        ) : (
          <div className="space-y-3">
            {filtered.map((rec) => (
              <div
                key={rec.id}
                className="flex flex-col gap-3 rounded-xl border border-slate-200 p-3.5 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-base font-bold uppercase">
                      {rec.platform_slug}
                    </span>
                    <StatusBadge
                      status={rec.source === "ocr" ? "profit" : rec.source === "edited" ? "caution" : "neutral"}
                      label={sourceLabel(rec.source)}
                    />
                    <span className="text-xs text-slate-500">{formatDateIST(rec.record_date)}</span>
                  </div>
                  <div className="mt-1 text-xs text-slate-500">
                    {rec.completed_orders} orders · Incentives {formatINR(rec.incentives_paise)}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <MoneyFigure paise={rec.gross_paise} tone="profit" size="md" />
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={t.earningsPage.editBtn}
                      onClick={() => {
                        setEditingId(rec.id);
                        setPlatform(rec.platform_slug);
                        setRecordDate(rec.record_date);
                        setGrossRupees(String(Math.round(rec.gross_paise / 100)));
                        setIncentivesRupees(String(Math.round(rec.incentives_paise / 100)));
                        setBonusesRupees(String(Math.round(rec.bonuses_paise / 100)));
                        setOrders(String(rec.completed_orders));
                        setNotes(rec.notes);
                      }}
                    >
                      <Edit3 className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={t.earningsPage.dupBtn}
                      onClick={() => void handleDuplicate(rec)}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={t.earningsPage.delBtn}
                      onClick={() => void handleDelete(rec)}
                    >
                      <Trash2 className="h-4 w-4 text-[#E63946]" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
