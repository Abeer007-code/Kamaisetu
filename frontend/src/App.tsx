import { useCallback, useEffect, useState } from "react";
import { Activity, AlertCircle, CheckCircle2, Languages, RefreshCw } from "lucide-react";
import { en } from "./i18n/en";
import { hi } from "./i18n/hi";
import { fetchHealth, type HealthResponse } from "./lib/api";

type Lang = "en" | "hi";

export default function App() {
  const [lang, setLang] = useState<Lang>("en");
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const t = lang === "en" ? en : hi;

  const checkApi = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchHealth();
      setHealth(data);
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
    <div className="min-h-screen bg-[#F4F6F8] text-[#14213D]">
      <header className="bg-[#14213D] text-white shadow-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
          <div>
            <div className="font-display text-2xl font-extrabold tracking-tight">
              {t.brand.devanagari}
            </div>
            <div className="text-xs font-medium tracking-widest text-slate-300 uppercase">
              {t.brand.name}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setLang((prev) => (prev === "en" ? "hi" : "en"))}
            className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-white/20"
          >
            <Languages className="h-4 w-4" />
            <span>{t.language.toggleLabel}</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-10">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-semibold text-[#20C997]">{t.brand.tagline}</p>
          <h1 className="font-display mt-1 text-3xl font-bold text-[#14213D]">
            {t.brand.devanagari} · {t.brand.name}
          </h1>
          <p className="mt-2 text-slate-600">{t.brand.subtitle}</p>

          <div className="my-6 border-t border-dashed border-slate-300" />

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
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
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

            <button
              type="button"
              onClick={() => void checkApi()}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#14213D] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1e325c] disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              <span>{t.health.retry}</span>
            </button>
          </div>

          {health && (
            <dl className="mt-5 grid grid-cols-1 gap-3 rounded-xl bg-[#F4F6F8] p-4 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-slate-500">{t.health.serviceLabel}</dt>
                <dd className="font-semibold text-[#14213D]">{health.service}</dd>
              </div>
              <div>
                <dt className="text-slate-500">{t.health.versionLabel}</dt>
                <dd className="font-semibold text-[#14213D]">{health.version}</dd>
              </div>
              <div>
                <dt className="text-slate-500">{t.health.envLabel}</dt>
                <dd className="font-semibold text-[#14213D]">{health.environment}</dd>
              </div>
            </dl>
          )}

          {error && (
            <div className="mt-4 rounded-xl border border-[#E63946]/30 bg-[#E63946]/10 p-3 text-sm text-[#E63946]">
              {error}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
