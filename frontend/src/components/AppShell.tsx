import {
  Activity,
  BookOpen,
  Bot,
  Calculator,
  FileText,
  Fuel,
  Gauge,
  HandHelping,
  Home,
  IndianRupee,
  Languages,
  Lock,
  MapPin,
  Menu,
  Moon,
  Receipt,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Sun,
  User,
  Users,
  Volume2,
  Wallet,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { SUPPORTED_LANGUAGES, getSpeechLocale, type SupportedLang } from "../i18n";
import type { TranslationKeys } from "../i18n/en";
import { speakText } from "../lib/speech";
import { ConnectionBanner } from "./ConnectionBanner";
import { BrandLogo, Drawer } from "./ui";

interface NavItem {
  to: string;
  label: string;
  icon: typeof Home;
}

export function AppShell({
  t,
  lang,
  onSelectLang,
  children,
}: {
  t: TranslationKeys;
  lang: SupportedLang;
  onSelectLang: (lang: SupportedLang) => void;
  children: ReactNode;
}) {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();

  const allRoutes: NavItem[] = [
    { to: "/dashboard", label: t.nav.dashboard, icon: Gauge },
    { to: "/order-check", label: t.nav.orderCheck, icon: Calculator },
    { to: "/earnings", label: t.nav.earnings, icon: IndianRupee },
    { to: "/expenses", label: t.nav.expenses, icon: Receipt },
    { to: "/leak-detector", label: t.nav.leakDetector, icon: Activity },
    { to: "/ev-simulator", label: t.nav.evSimulator, icon: Fuel },
    { to: "/heatmap", label: t.nav.heatmap, icon: MapPin },
    { to: "/reports", label: t.nav.reports, icon: FileText },
    { to: "/assistant", label: t.nav.assistant, icon: Bot },
    { to: "/privacy-centre", label: "Privacy Centre", icon: ShieldCheck },
    { to: "/referrals", label: "Invite Friends", icon: Users },
    { to: "/awareness", label: "Asli Kamai Guide", icon: BookOpen },
    { to: "/sahayak", label: "Sahayak Helper", icon: HandHelping },
    { to: "/onboarding", label: t.nav.onboarding, icon: SlidersHorizontal },
    { to: "/settings", label: t.nav.settings, icon: Settings },
    { to: "/", label: t.nav.landing, icon: Sparkles },
  ];

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
      isActive
        ? "bg-[#20C997] text-[#14213D] font-bold shadow-sm"
        : "text-slate-200 hover:bg-white/10"
    }`;

  return (
    <div className="min-h-screen bg-[#F4F6F8] text-[#14213D] transition-colors dark:bg-[#0B1221] dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-[#14213D] text-white md:flex">
        <div className="border-b border-white/10 px-4 py-4">
          <Link to="/">
            <BrandLogo
              devanagari={t.brand.devanagari}
              name={t.brand.name}
              tagline={t.brand.tagline}
            />
          </Link>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Primary">
          {allRoutes.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink key={item.to} to={item.to} end={item.to === "/"} className={linkClass}>
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-3 space-y-2">
          <div className="flex gap-2">
            <select
              aria-label="Language"
              value={lang}
              onChange={(e) => onSelectLang(e.target.value as SupportedLang)}
              className="flex-1 rounded-xl border border-white/20 bg-[#14213D] px-2 py-2 text-xs font-semibold text-white"
            >
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeLabel}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => {
                const h1 = document.querySelector("main h1")?.textContent || t.brand.tagline;
                speakText(h1, getSpeechLocale(lang));
              }}
              aria-label={t.simpleOnboarding.listenBtn}
              className="flex items-center justify-center rounded-xl border border-white/20 bg-white/10 px-2.5 py-2 text-xs font-semibold text-white hover:bg-white/20"
            >
              <Volume2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="flex items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/20"
            >
              {theme === "light" ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
            </button>
          </div>
          <Link
            to={user ? "/profile" : "/login"}
            className="flex items-center justify-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/20"
          >
            <User className="h-3.5 w-3.5" />
            <span>{user ? t.nav.profile : t.nav.login}</span>
          </Link>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between bg-[#14213D] px-3 py-2.5 text-white shadow md:hidden">
        <Link to="/" className="min-w-0">
          <BrandLogo devanagari={t.brand.devanagari} name={t.brand.name} compact />
        </Link>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              const h1 = document.querySelector("main h1")?.textContent || t.brand.tagline;
              speakText(h1, getSpeechLocale(lang));
            }}
            aria-label={t.simpleOnboarding.listenBtn}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-white"
          >
            <Volume2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onSelectLang(lang === "en" ? "hi" : "en")}
            className="inline-flex h-9 items-center gap-1 rounded-lg border border-white/20 bg-white/10 px-2.5 text-xs font-semibold text-white"
          >
            <Languages className="h-3.5 w-3.5" />
            <span>{lang === "en" ? "हिन्दी" : "EN"}</span>
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-white"
          >
            {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label={t.nav.moreTools}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#20C997] text-[#14213D]"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="md:pl-64">
        <main className="mx-auto max-w-5xl px-3 py-5 pb-24 sm:px-6 md:py-8 md:pb-10">
          <ConnectionBanner retryLabel={t.common.retry} />
          {["/dashboard", "/earnings", "/expenses", "/reports"].includes(location.pathname) && (
            <div className="mb-3 flex justify-end">
              <Link
                to="/privacy-centre"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#20C997]/40 bg-[#20C997]/10 px-3 py-1 text-xs font-semibold text-[#0F766E] hover:bg-[#20C997]/20 dark:text-[#20C997]"
              >
                <Lock className="h-3 w-3" />
                <span>Private &amp; Locked</span>
              </Link>
            </div>
          )}
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-[#14213D]/95 md:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-5 items-end px-1 py-1.5">
          <Link
            to="/dashboard"
            className={`flex flex-col items-center gap-0.5 py-1 text-[11px] font-semibold ${
              location.pathname === "/dashboard"
                ? "text-[#20C997]"
                : "text-slate-600 dark:text-slate-300"
            }`}
          >
            <Home className="h-5 w-5" />
            <span className="truncate">{t.nav.home}</span>
          </Link>

          <Link
            to="/earnings"
            className={`flex flex-col items-center gap-0.5 py-1 text-[11px] font-semibold ${
              location.pathname === "/earnings"
                ? "text-[#20C997]"
                : "text-slate-600 dark:text-slate-300"
            }`}
          >
            <Wallet className="h-5 w-5" />
            <span className="truncate">{t.nav.earnings}</span>
          </Link>

          {/* Raised Center Order Check CTA */}
          <Link
            to="/order-check"
            className="flex flex-col items-center justify-center -mt-4"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl border-4 border-[#F4F6F8] bg-[#20C997] text-[#14213D] shadow-lg dark:border-[#0B1221]">
              <Calculator className="h-5 w-5" />
            </span>
            <span className="mt-0.5 text-[10px] font-bold text-[#14213D] dark:text-[#20C997]">
              {t.nav.orderCheck}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="flex flex-col items-center gap-0.5 py-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300"
          >
            <Activity className="h-5 w-5" />
            <span className="truncate">{t.nav.insights}</span>
          </button>

          <Link
            to={user ? "/profile" : "/login"}
            className={`flex flex-col items-center gap-0.5 py-1 text-[11px] font-semibold ${
              location.pathname === "/profile" || location.pathname === "/login"
                ? "text-[#20C997]"
                : "text-slate-600 dark:text-slate-300"
            }`}
          >
            <User className="h-5 w-5" />
            <span className="truncate">{user ? t.nav.profile : t.nav.login}</span>
          </Link>
        </div>
      </nav>

      {/* Mobile All-Screens Drawer */}
      <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title={t.nav.moreTools}>
        <div className="space-y-1">
          {allRoutes.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                onClick={() => setDrawerOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold ${
                    isActive
                      ? "bg-[#20C997]/20 text-[#14213D] dark:text-[#20C997]"
                      : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </div>
      </Drawer>
    </div>
  );
}
