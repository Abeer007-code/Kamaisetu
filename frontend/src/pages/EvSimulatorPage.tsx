import { motion } from "framer-motion";
import { Bike, Zap } from "lucide-react";
import { useEffect, useState } from "react";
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
import { Card, ChartWrapper, Input, LaneDivider, StatusBadge } from "../components/ui";
import type { TranslationKeys } from "../i18n/en";
import { comparePetrolVsEv, type EvComparisonResult } from "../lib/api";
import { formatINR } from "../lib/format";

export function EvSimulatorPage({ t }: { t: TranslationKeys }) {
  const [monthlyKm, setMonthlyKm] = useState(2000);
  const [petrolMileage, setPetrolMileage] = useState(45);
  const [petrolPrice, setPetrolPrice] = useState(105);
  const [petrolMaint, setPetrolMaint] = useState(1500);
  const [evEff, setEvEff] = useState(30);
  const [elecPrice, setElecPrice] = useState(8);
  const [evMaint, setEvMaint] = useState(500);
  const [evBattery, setEvBattery] = useState(700);
  const [evRental, setEvRental] = useState(4500);
  const [ownedUpfront, setOwnedUpfront] = useState(45000);

  const [result, setResult] = useState<EvComparisonResult | null>(null);

  useEffect(() => {
    let active = true;
    comparePetrolVsEv({
      monthly_km: monthlyKm,
      petrol_mileage_km_per_l: Math.max(1, petrolMileage),
      petrol_price_paise_per_l: Math.round(petrolPrice * 100),
      petrol_maintenance_paise: Math.round(petrolMaint * 100),
      ev_efficiency_km_per_kwh: Math.max(1, evEff),
      electricity_price_paise_per_kwh: Math.round(elecPrice * 100),
      ev_maintenance_paise: Math.round(evMaint * 100),
      ev_battery_monthly_paise: Math.round(evBattery * 100),
      ev_rental_monthly_paise: Math.round(evRental * 100),
      owned_ev_upfront_paise: Math.round(ownedUpfront * 100),
    })
      .then((res) => {
        if (active) setResult(res.result);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [
    monthlyKm,
    petrolMileage,
    petrolPrice,
    petrolMaint,
    evEff,
    elecPrice,
    evMaint,
    evBattery,
    evRental,
    ownedUpfront,
  ]);

  const labelFor = (key: string) => {
    if (key === "current_petrol") return t.evPage.currentPetrol;
    if (key === "electric_scooter") return t.evPage.electricScooter;
    if (key === "rented_ev") return t.evPage.rentedEv;
    return t.evPage.ownedEv;
  };

  const chartData =
    result?.options.map((o) => ({
      name: labelFor(o.option_key),
      Energy: Math.round(o.energy_paise / 100),
      Rental: Math.round(o.rental_paise / 100),
      Maintenance: Math.round(o.maintenance_paise / 100),
      Battery: Math.round(o.battery_paise / 100),
    })) ?? [];

  const petrolOpt = result?.options.find((o) => o.option_key === "current_petrol");
  const ownedOpt = result?.options.find((o) => o.option_key === "owned_ev");
  const maxTotal = Math.max(
    1,
    ...(result?.options.map((o) => o.total_monthly_paise) ?? [1])
  );

  return (
    <div className="space-y-6">
      <Card size="standard">
        <h1 className="font-display text-2xl font-extrabold text-[#14213D] dark:text-white">
          {t.screens.evSimulator.title}
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          {t.screens.evSimulator.subtitle}
        </p>
        <p className="mt-2 text-xs font-medium text-[#d97706] dark:text-[#F4A261]">
          {t.evPage.sampleNote}
        </p>

        <LaneDivider />

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          <Input
            label={t.evPage.monthlyKm}
            type="number"
            min="0"
            value={monthlyKm}
            onChange={(e) => setMonthlyKm(Number(e.target.value) || 0)}
          />
          <Input
            label={t.onboardingForm.petrolMileage}
            type="number"
            min="5"
            value={petrolMileage}
            onChange={(e) => setPetrolMileage(Number(e.target.value) || 1)}
          />
          <Input
            label={t.onboardingForm.petrolPrice}
            type="number"
            min="10"
            value={petrolPrice}
            onChange={(e) => setPetrolPrice(Number(e.target.value) || 0)}
          />
          <Input
            label={t.evPage.petrolMaint}
            type="number"
            min="0"
            value={petrolMaint}
            onChange={(e) => setPetrolMaint(Number(e.target.value) || 0)}
          />
          <Input
            label={t.onboardingForm.evEfficiency}
            type="number"
            min="5"
            value={evEff}
            onChange={(e) => setEvEff(Number(e.target.value) || 1)}
          />
          <Input
            label={t.onboardingForm.electricityPrice}
            type="number"
            min="0"
            value={elecPrice}
            onChange={(e) => setElecPrice(Number(e.target.value) || 0)}
          />
          <Input
            label={t.evPage.evMaint}
            type="number"
            min="0"
            value={evMaint}
            onChange={(e) => setEvMaint(Number(e.target.value) || 0)}
          />
          <Input
            label={t.evPage.evBattery}
            type="number"
            min="0"
            value={evBattery}
            onChange={(e) => setEvBattery(Number(e.target.value) || 0)}
          />
          <Input
            label={t.evPage.evRental}
            type="number"
            min="0"
            value={evRental}
            onChange={(e) => setEvRental(Number(e.target.value) || 0)}
          />
          <Input
            label={t.evPage.ownedUpfront}
            type="number"
            min="0"
            value={ownedUpfront}
            onChange={(e) => setOwnedUpfront(Number(e.target.value) || 0)}
          />
        </div>
      </Card>

      {result && (
        <>
          {/* Parallel Roads Cost Race */}
          <Card size="hero">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-white">
                {t.evPage.parallelRoads}
              </h2>
              <StatusBadge
                status={ownedOpt?.breaks_even ? "profit" : "loss"}
                label={result.insight}
              />
            </div>

            <div className="mt-4 space-y-3">
              {[petrolOpt, ownedOpt].filter(Boolean).map((opt) => {
                if (!opt) return null;
                const pct = Math.min(100, Math.round((opt.total_monthly_paise / maxTotal) * 100));
                const isPetrol = opt.option_key === "current_petrol";
                return (
                  <div key={opt.option_key} className="rounded-xl bg-white/10 p-3">
                    <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
                      <span className="flex items-center gap-1.5">
                        {isPetrol ? (
                          <Bike className="h-4 w-4 text-[#F4A261]" />
                        ) : (
                          <Zap className="h-4 w-4 text-[#20C997]" />
                        )}
                        {labelFor(opt.option_key)}
                      </span>
                      <span>{formatINR(opt.total_monthly_paise)}/mo</span>
                    </div>
                    <div className="h-3 w-full overflow-hidden rounded-full bg-slate-900">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.45 }}
                        className={`h-full rounded-full ${
                          isPetrol ? "bg-[#F4A261]" : "bg-[#20C997]"
                        }`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* 4-Option Comparison Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {result.options.map((opt) => (
              <Card key={opt.option_key} size="metric">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-base font-bold">
                    {labelFor(opt.option_key)}
                  </span>
                  {opt.option_key !== "current_petrol" && (
                    <StatusBadge
                      status={opt.breaks_even ? "profit" : "loss"}
                      label={
                        opt.breaks_even
                          ? opt.break_even_months
                            ? `${opt.break_even_months} mo`
                            : t.evPage.breakEven
                          : t.evPage.noBreakEven
                      }
                    />
                  )}
                </div>
                <div className="mt-2 font-display text-2xl font-extrabold">
                  {formatINR(opt.total_monthly_paise)}
                  <span className="text-xs font-normal text-slate-500">/mo</span>
                </div>
                <div className="mt-2 space-y-1 text-xs text-slate-600 dark:text-slate-400">
                  <div>
                    {t.evPage.monthlySavings}:{" "}
                    <strong className={opt.monthly_savings_paise > 0 ? "text-[#20C997]" : "text-[#E63946]"}>
                      {formatINR(opt.monthly_savings_paise)}
                    </strong>
                  </div>
                  <div>
                    {t.evPage.annualSavings}: <strong>{formatINR(opt.annual_savings_paise)}</strong>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Animated Comparison Chart */}
          <ChartWrapper title={t.evPage.chartTitle}>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                  <XAxis dataKey="name" fontSize={11} />
                  <YAxis fontSize={11} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="Energy" stackId="a" fill="#14213D" />
                  <Bar dataKey="Rental" stackId="a" fill="#E63946" />
                  <Bar dataKey="Maintenance" stackId="a" fill="#F4A261" />
                  <Bar dataKey="Battery" stackId="a" fill="#20C997" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartWrapper>
        </>
      )}
    </div>
  );
}
