import { useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, LogOut, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import type { TranslationKeys } from "../i18n/en";
import { fetchMe, updateProfile } from "../lib/api";

export function ProfilePage({
  t,
  onLangChange,
}: {
  t: TranslationKeys;
  onLangChange: (lang: "en" | "hi") => void;
}) {
  const { user, accessToken, signOut } = useAuth();
  const [fullName, setFullName] = useState("");
  const [city, setCity] = useState("Indore");
  const [preferredLanguage, setPreferredLanguage] = useState<"en" | "hi">("en");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!accessToken) {
      setLoading(false);
      return;
    }
    let mounted = true;
    fetchMe(accessToken)
      .then((res) => {
        if (!mounted) return;
        setFullName(res.profile.full_name);
        setCity(res.profile.city || "Indore");
        setPreferredLanguage(res.profile.preferred_language);
      })
      .catch((err) => {
        if (mounted) setError(err instanceof Error ? err.message : "Failed to load profile");
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [accessToken]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!accessToken) return;
    setSaving(true);
    setSaved(false);
    setError(null);
    try {
      await updateProfile(accessToken, {
        full_name: fullName.trim(),
        city: city.trim() || "Indore",
        preferred_language: preferredLanguage,
      });
      onLangChange(preferredLanguage);
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save profile");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
        {t.profile.loading}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#14213D]">{t.profile.title}</h1>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-600">
            <ShieldCheck className="h-4 w-4 text-[#20C997]" />
            <span>{t.profile.subtitle}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={() => void signOut()}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>{t.nav.logout}</span>
        </button>
      </div>

      <dl className="mt-5 grid grid-cols-1 gap-3 rounded-xl bg-[#F4F6F8] p-4 text-xs sm:grid-cols-2">
        <div>
          <dt className="text-slate-500">{t.profile.emailLabel}</dt>
          <dd className="mt-0.5 font-semibold text-[#14213D]">{user?.email || "-"}</dd>
        </div>
        <div>
          <dt className="text-slate-500">{t.profile.userIdLabel}</dt>
          <dd className="mt-0.5 truncate font-mono text-[#14213D]">{user?.id || "-"}</dd>
        </div>
      </dl>

      <form onSubmit={handleSave} className="mt-5 space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            {t.profile.fullName}
          </label>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-[#14213D] focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">{t.profile.city}</label>
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-[#14213D] focus:outline-none"
            required
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            {t.profile.preferredLanguage}
          </label>
          <select
            value={preferredLanguage}
            onChange={(e) => setPreferredLanguage(e.target.value as "en" | "hi")}
            className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-[#14213D] focus:outline-none"
          >
            <option value="en">{t.profile.english}</option>
            <option value="hi">{t.profile.hindi}</option>
          </select>
        </div>

        {error && (
          <div className="rounded-xl bg-[#E63946]/10 p-3 text-sm text-[#E63946]">{error}</div>
        )}
        {saved && (
          <div className="flex items-center gap-2 rounded-xl bg-[#20C997]/15 p-3 text-sm text-[#14213D]">
            <CheckCircle2 className="h-4 w-4 text-[#20C997]" />
            <span>{t.profile.saved}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-xl bg-[#14213D] py-2.5 text-sm font-semibold text-white transition hover:bg-[#1e325c] disabled:opacity-50"
        >
          {saving ? t.profile.saving : t.profile.saveBtn}
        </button>
      </form>
    </div>
  );
}
