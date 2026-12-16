import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MapPin, ShieldCheck, Trash2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button, Card, Input, LaneDivider, Select, StatusBadge, useToast } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import type { TranslationKeys } from "../i18n/en";
import {
  fetchHeatmapConsent,
  fetchHeatmapZones,
  updateHeatmapConsent,
  withdrawHeatmapContributions,
  type HeatmapZone,
} from "../lib/api";
import { formatINR } from "../lib/format";

export function HeatmapPage({ t }: { t: TranslationKeys }) {
  const { accessToken } = useAuth();
  const { showToast } = useToast();

  const [mode, setMode] = useState<"simulated" | "real">("simulated");
  const [platform, setPlatform] = useState("all");
  const [timeSlot, setTimeSlot] = useState("all");
  const [vehicleType, setVehicleType] = useState("all");
  const [date, setDate] = useState("");
  const [zones, setZones] = useState<HeatmapZone[]>([]);
  const [insights, setInsights] = useState<string[]>([]);
  const [notice, setNotice] = useState("");
  const [optIn, setOptIn] = useState(false);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  const loadZones = useCallback(async () => {
    try {
      const res = await fetchHeatmapZones({
        mode,
        platform,
        time_slot: timeSlot,
        vehicle_type: vehicleType,
        date,
      });
      setZones(res.zones);
      setInsights(res.insights);
      setNotice(res.notice);
    } catch {
      // ignore transient errors
    }
  }, [mode, platform, timeSlot, vehicleType, date]);

  useEffect(() => {
    void loadZones();
  }, [loadZones]);

  useEffect(() => {
    if (accessToken) {
      fetchHeatmapConsent(accessToken)
        .then((res) => setOptIn(res.opt_in))
        .catch(() => {});
    }
  }, [accessToken]);

  // Initialize Leaflet + OpenStreetMap
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;
    try {
      const map = L.map(mapContainerRef.current).setView([22.7196, 75.8577], 12);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
      }).addTo(map);
      const group = L.layerGroup().addTo(map);
      mapInstanceRef.current = map;
      layerGroupRef.current = group;
    } catch {
      // jsdom or headless environment without canvas
    }
    return () => {
      mapInstanceRef.current?.remove();
      mapInstanceRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  // Update zone circles when zones change
  useEffect(() => {
    const group = layerGroupRef.current;
    if (!group) return;
    group.clearLayers();
    for (const z of zones) {
      const hourly = z.avg_net_hourly_paise;
      const color =
        hourly === null
          ? "#94a3b8"
          : hourly >= 11500
            ? "#20C997"
            : hourly >= 9500
              ? "#F4A261"
              : "#E63946";

      const circle = L.circle([z.lat, z.lng], {
        radius: 1300,
        color,
        fillColor: color,
        fillOpacity: 0.42,
        weight: 2,
      });
      const label =
        hourly !== null
          ? `<b>${z.zone_name}</b><br/>Net Hourly: ₹${Math.round(hourly / 100)}/hr<br/>Avg Wait: ${z.avg_wait_minutes ?? 0} min`
          : `<b>${z.zone_name}</b><br/>${t.heatmapPage.belowThreshold}`;
      circle.bindPopup(label);
      circle.addTo(group);
    }
  }, [zones, t.heatmapPage.belowThreshold]);

  const handleConsentToggle = async (next: boolean) => {
    setOptIn(next);
    if (accessToken) {
      try {
        await updateHeatmapConsent(accessToken, next);
        showToast(next ? "Opted in to anonymised zone stats." : "Opted out.", "info");
      } catch {
        // ignore
      }
    }
  };

  const handleWithdrawDelete = async () => {
    if (!accessToken) return;
    try {
      const res = await withdrawHeatmapContributions(accessToken);
      setOptIn(false);
      showToast(`Deleted ${res.deleted_count} contributions.`, "info");
      void loadZones();
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6">
      <Card size="standard">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="font-display flex items-center gap-2 text-2xl font-extrabold text-[#14213D] dark:text-white">
              <MapPin className="h-6 w-6 text-[#20C997]" />
              <span>{t.screens.heatmap.title}</span>
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              {t.screens.heatmap.subtitle}
            </p>
          </div>
          <StatusBadge
            status={mode === "simulated" ? "caution" : "profit"}
            label={mode === "simulated" ? t.heatmapPage.modeSimulated : t.heatmapPage.modeReal}
          />
        </div>

        {notice && (
          <div className="mt-3 rounded-xl bg-[#F4A261]/15 p-3 text-xs font-semibold text-[#9a4d0e] dark:text-[#F4A261]">
            {notice}
          </div>
        )}

        {/* Filters */}
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
          <Select
            label="Data Mode"
            value={mode}
            onChange={(e) => setMode(e.target.value as "simulated" | "real")}
          >
            <option value="simulated">{t.heatmapPage.modeSimulated}</option>
            <option value="real">{t.heatmapPage.modeReal}</option>
          </Select>
          <Select
            label={t.earningsPage.platform}
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
          >
            <option value="all">{t.earningsPage.filterPlatform}</option>
            <option value="zomato">Zomato</option>
            <option value="swiggy">Swiggy</option>
            <option value="blinkit">Blinkit</option>
            <option value="zepto">Zepto</option>
            <option value="rapido">Rapido</option>
          </Select>
          <Select
            label={t.heatmapPage.timeSlot}
            value={timeSlot}
            onChange={(e) => setTimeSlot(e.target.value)}
          >
            <option value="all">{t.heatmapPage.allSlots}</option>
            <option value="morning">{t.heatmapPage.morning}</option>
            <option value="afternoon">{t.heatmapPage.afternoon}</option>
            <option value="evening">{t.heatmapPage.evening}</option>
            <option value="night">{t.heatmapPage.night}</option>
          </Select>
          <Select
            label={t.onboardingForm.vehicleType}
            value={vehicleType}
            onChange={(e) => setVehicleType(e.target.value)}
          >
            <option value="all">{t.heatmapPage.allVehicles}</option>
            <option value="petrol_bike">{t.onboardingForm.petrolBike}</option>
            <option value="electric_scooter">{t.onboardingForm.electricScooter}</option>
            <option value="electric_bike">{t.onboardingForm.electricBike}</option>
          </Select>
          <Input
            label={t.earningsPage.date}
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
      </Card>

      {/* Leaflet Map */}
      <Card size="standard" className="overflow-hidden p-0">
        <div ref={mapContainerRef} className="h-80 w-full z-10" />
      </Card>

      {/* Zone Breakdown & Insights */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {zones.map((z) => (
          <Card key={z.zone_code} size="metric">
            <div className="flex items-center justify-between">
              <span className="font-display text-lg font-bold">{z.zone_name}</span>
              <StatusBadge
                status={z.is_simulated ? "caution" : z.real_stats_available ? "profit" : "neutral"}
                label={z.is_simulated ? "Simulated" : z.real_stats_available ? "Verified" : "Locked"}
              />
            </div>
            {z.avg_net_hourly_paise !== null ? (
              <div className="mt-2 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                <div className="font-display text-2xl font-extrabold text-[#20C997]">
                  {formatINR(z.avg_net_hourly_paise)}/hr
                </div>
                <div>
                  Avg Earnings: {formatINR(z.avg_earnings_paise ?? 0)} · Dist: {z.avg_distance_km} km
                </div>
                <div>
                  Fuel: {formatINR(z.avg_fuel_cost_paise ?? 0)} · Wait: {z.avg_wait_minutes} min
                </div>
              </div>
            ) : (
              <p className="mt-2 text-xs text-slate-500">{t.heatmapPage.belowThreshold}</p>
            )}
          </Card>
        ))}
      </div>

      {insights.length > 0 && (
        <Card size="receipt">
          <h2 className="font-display text-lg font-bold">{t.leakPage.insightsTitle}</h2>
          <LaneDivider />
          <ul className="space-y-2 text-sm">
            {insights.map((ins, i) => (
              <li key={i}>{ins}</li>
            ))}
          </ul>
        </Card>
      )}

      {/* Privacy & Opt-In Consent */}
      <Card size="standard">
        <h2 className="font-display flex items-center gap-2 text-lg font-bold">
          <ShieldCheck className="h-5 w-5 text-[#20C997]" />
          <span>{t.heatmapPage.consentTitle}</span>
        </h2>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
          {t.heatmapPage.consentDesc}
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              checked={optIn}
              onChange={(e) => void handleConsentToggle(e.target.checked)}
            />
            <span>{t.heatmapPage.optInLabel}</span>
          </label>
          {accessToken && (
            <Button
              variant="danger"
              size="sm"
              icon={<Trash2 className="h-4 w-4" />}
              onClick={() => void handleWithdrawDelete()}
            >
              {t.heatmapPage.withdrawDelete}
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}
