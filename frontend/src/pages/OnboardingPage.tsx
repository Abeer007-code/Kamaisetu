import { useEffect, useState, type FormEvent } from "react";
import { Fuel, Save, Zap } from "lucide-react";
import {
  Button,
  Card,
  Input,
  LaneDivider,
  MoneyFigure,
  Select,
  Skeleton,
  StatusBadge,
  useToast,
} from "../components/ui";
import { useAuth } from "../context/AuthContext";
import type { TranslationKeys } from "../i18n/en";
import {
  calculatePreview,
  fetchVehicleSettings,
  saveVehicleSettings,
  type ProfitSummary,
  type VehicleSettings,
  type VehicleType,
} from "../lib/api";
import { formatDateIST } from "../lib/format";

const DEFAULT_FORM: VehicleSettings = {
  vehicle_type: "petrol_bike",
  petrol_mileage_km_per_l: 45,
  petrol_price_paise_per_l: 10500,
  electricity_price_paise_per_kwh: 800,
  ev_efficiency_km_per_kwh: 30,
  daily_working_hours: 8,
  daily_km: 90,
  monthly_maintenance_paise: 130000,
  monthly_mobile_data_paise: 26000,
  working_days_per_month: 26,
  min_desired_hourly_paise: 10000,
  updated_at: new Date().toISOString(),
};

export function OnboardingPage({
  t,
  lang,
  onLangChange,
}: {
  t: TranslationKeys;
  lang: "en" | "hi";
  onLangChange: (lang: "en" | "hi") => void;
}) {
  const { accessToken } = useAuth();
  const { showToast } = useToast();
  const [form, setForm] = useState<VehicleSettings>(DEFAULT_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState<ProfitSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    if (accessToken) {
      fetchVehicleSettings(accessToken)
        .then((res) => {
          if (!mounted) return;
          setForm(res.vehicle);
          onLangChange(res.language);
        })
        .catch(() => {
          // keep defaults if offline
        })
        .finally(() => {
          if (mounted) setLoading(false);
        });
    } else {
      try {
        const local = localStorage.getItem("kamaisetu_vehicle");
        if (local) setForm(JSON.parse(local) as VehicleSettings);
      } catch {
        // ignore
      }
      setLoading(false);
    }
    return () => {
      mounted = false;
    };
  }, [accessToken, onLangChange]);

  useEffect(() => {
    let active = true;
    calculatePreview({
      gross_paise: 95000,
      work_km: form.daily_km,
      online_hours: form.daily_working_hours,
      idle_hours: 1.5,
      vehicle: { ...form, language: lang },
    })
      .then((res) => {
        if (active) setPreview(res.summary);
      })
      .catch(() => {
        // ignore transient preview error
      });
    return () => {
      active = false;
    };
  }, [form, lang]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (form.working_days_per_month < 1 || form.working_days_per_month > 31) {
      setError("Working days must be between 1 and 31.");
      return;
    }
    setSaving(true);
    try {
      const updated: VehicleSettings = { ...form, updated_at: new Date().toISOString() };
      if (accessToken) {
        await saveVehicleSettings(accessToken, { ...updated, language: lang });
      }
      localStorage.setItem("kamaisetu_vehicle", JSON.stringify(updated));
      setForm(updated);
      showToast(t.onboardingForm.savedToast, "success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Card size="standard">
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="mt-4 h-48 w-full" />
      </Card>
    );
  }

  const isPetrol = form.vehicle_type === "petrol_bike";

  return (
    <div className="space-y-6">
      <Card size="receipt">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h1 className="font-display text-2xl font-extrabold text-[#14213D] dark:text-white sm:text-3xl">
              {t.screens.onboarding.title}
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              {t.screens.onboarding.subtitle}
            </p>
          </div>
          <StatusBadge
            status="caution"
            label={`${t.onboardingForm.manualFuelBadge} · ${t.onboardingForm.lastUpdated} ${formatDateIST(
              form.updated_at || new Date().toISOString()
            )}`}
          />
        </div>

        <LaneDivider />

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label={t.onboardingForm.vehicleType}
              value={form.vehicle_type}
              onChange={(e) =>
                setForm({ ...form, vehicle_type: e.target.value as VehicleType })
              }
            >
              <option value="petrol_bike">{t.onboardingForm.petrolBike}</option>
              <option value="electric_scooter">{t.onboardingForm.electricScooter}</option>
              <option value="electric_bike">{t.onboardingForm.electricBike}</option>
            </Select>

            <Select
              label={t.onboardingForm.language}
              value={lang}
              onChange={(e) => onLangChange(e.target.value as "en" | "hi")}
            >
              <option value="en">{t.profile.english}</option>
              <option value="hi">{t.profile.hindi}</option>
            </Select>
          </div>

          {isPetrol ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label={t.onboardingForm.petrolMileage}
                type="number"
                step="0.5"
                min="5"
                icon={<Fuel className="h-4 w-4" />}
                value={form.petrol_mileage_km_per_l}
                onChange={(e) =>
                  setForm({ ...form, petrol_mileage_km_per_l: Number(e.target.value) || 1 })
                }
                required
              />
              <Input
                label={t.onboardingForm.petrolPrice}
                type="number"
                step="0.5"
                min="10"
                value={form.petrol_price_paise_per_l / 100}
                onChange={(e) =>
                  setForm({
                    ...form,
                    petrol_price_paise_per_l: Math.round((Number(e.target.value) || 0) * 100),
                  })
                }
                required
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label={t.onboardingForm.evEfficiency}
                type="number"
                step="0.5"
                min="5"
                icon={<Zap className="h-4 w-4" />}
                value={form.ev_efficiency_km_per_kwh}
                onChange={(e) =>
                  setForm({ ...form, ev_efficiency_km_per_kwh: Number(e.target.value) || 1 })
                }
                required
              />
              <Input
                label={t.onboardingForm.electricityPrice}
                type="number"
                step="0.5"
                min="0"
                value={form.electricity_price_paise_per_kwh / 100}
                onChange={(e) =>
                  setForm({
                    ...form,
                    electricity_price_paise_per_kwh: Math.round(
                      (Number(e.target.value) || 0) * 100
                    ),
                  })
                }
                required
              />
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input
              label={t.onboardingForm.dailyHours}
              type="number"
              step="0.5"
              min="0"
              max="24"
              value={form.daily_working_hours}
              onChange={(e) =>
                setForm({ ...form, daily_working_hours: Number(e.target.value) || 0 })
              }
              required
            />
            <Input
              label={t.onboardingForm.dailyKm}
              type="number"
              step="1"
              min="0"
              value={form.daily_km}
              onChange={(e) => setForm({ ...form, daily_km: Number(e.target.value) || 0 })}
              required
            />
            <Input
              label={t.onboardingForm.workingDays}
              type="number"
              min="1"
              max="31"
              value={form.working_days_per_month}
              onChange={(e) =>
                setForm({ ...form, working_days_per_month: Number(e.target.value) || 26 })
              }
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input
              label={t.onboardingForm.monthlyMaintenance}
              type="number"
              min="0"
              value={form.monthly_maintenance_paise / 100}
              onChange={(e) =>
                setForm({
                  ...form,
                  monthly_maintenance_paise: Math.round((Number(e.target.value) || 0) * 100),
                })
              }
              required
            />
            <Input
              label={t.onboardingForm.monthlyData}
              type="number"
              min="0"
              value={form.monthly_mobile_data_paise / 100}
              onChange={(e) =>
                setForm({
                  ...form,
                  monthly_mobile_data_paise: Math.round((Number(e.target.value) || 0) * 100),
                })
              }
              required
            />
            <Input
              label={t.onboardingForm.minHourly}
              type="number"
              min="0"
              value={form.min_desired_hourly_paise / 100}
              onChange={(e) =>
                setForm({
                  ...form,
                  min_desired_hourly_paise: Math.round((Number(e.target.value) || 0) * 100),
                })
              }
              required
            />
          </div>

          {error && (
            <div className="rounded-xl bg-[#E63946]/10 p-3 text-sm text-[#E63946]">{error}</div>
          )}

          <Button
            type="submit"
            variant="profit"
            size="lg"
            loading={saving}
            icon={<Save className="h-4 w-4" />}
            className="w-full sm:w-auto"
          >
            {t.onboardingForm.saveBtn}
          </Button>
        </form>
      </Card>

      {preview && (
        <Card size="hero">
          <div className="text-xs font-bold uppercase tracking-wide text-[#20C997]">
            {t.onboardingForm.previewTitle}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-5">
            <MoneyFigure
              paise={preview.energy_paise}
              tone="caution"
              size="md"
              label={t.onboardingForm.energyCost}
            />
            <MoneyFigure
              paise={preview.maintenance_paise}
              tone="inverse"
              size="md"
              label={t.onboardingForm.dailyMaint}
            />
            <MoneyFigure
              paise={preview.data_paise}
              tone="inverse"
              size="md"
              label={t.onboardingForm.dailyData}
            />
            <MoneyFigure
              paise={preview.operating_profit_paise}
              tone={preview.operating_profit_paise >= 0 ? "profit" : "loss"}
              size="md"
              label={t.onboardingForm.estProfit}
            />
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                {t.onboardingForm.netHourly}
              </div>
              <div className="font-display text-2xl font-bold text-white tabular-nums">
                {preview.net_hourly_paise !== null
                  ? `₹${Math.round(preview.net_hourly_paise / 100)}/hr`
                  : "—"}
              </div>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
