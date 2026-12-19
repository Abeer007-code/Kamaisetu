import { MotionConfig } from "framer-motion";
import { lazy, Suspense, useState } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AppShell } from "./components/AppShell";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { Card, Skeleton, ToastProvider } from "./components/ui";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { en } from "./i18n/en";
import { hi } from "./i18n/hi";
import {
  ForgotPasswordPage,
  LoginPage,
  RegisterPage,
  ResetPasswordPage,
} from "./pages/AuthPages";
import { EarningsPage } from "./pages/EarningsPage";
import { ExpensesPage } from "./pages/ExpensesPage";
import { LandingScreen } from "./pages/ModuleScreens";
import { OnboardingPage } from "./pages/OnboardingPage";
import { OrderCheckPage } from "./pages/OrderCheckPage";
import { ProfilePage } from "./pages/ProfilePage";
import { SettingsPage } from "./pages/SettingsPage";

// Lazy-load heavier chart & map routes for faster initial load on mobile
const DashboardPage = lazy(() =>
  import("./pages/DashboardPage").then((m) => ({ default: m.DashboardPage }))
);
const LeakDetectorPage = lazy(() =>
  import("./pages/LeakDetectorPage").then((m) => ({ default: m.LeakDetectorPage }))
);
const HeatmapPage = lazy(() =>
  import("./pages/HeatmapPage").then((m) => ({ default: m.HeatmapPage }))
);
const EvSimulatorPage = lazy(() =>
  import("./pages/EvSimulatorPage").then((m) => ({ default: m.EvSimulatorPage }))
);
const ReportsPage = lazy(() =>
  import("./pages/ReportsPage").then((m) => ({ default: m.ReportsPage }))
);
const AssistantPage = lazy(() =>
  import("./pages/AssistantPage").then((m) => ({ default: m.AssistantPage }))
);

type Lang = "en" | "hi";

function RouteFallback() {
  return (
    <Card size="standard">
      <Skeleton className="h-8 w-1/3" />
      <Skeleton className="mt-4 h-48 w-full" />
    </Card>
  );
}

function detectDefaultLang(): Lang {
  try {
    const saved = localStorage.getItem("kamaisetu_lang");
    if (saved === "hi" || saved === "en") return saved;
    if (typeof navigator !== "undefined" && navigator.language?.toLowerCase().startsWith("hi")) {
      return "hi";
    }
  } catch {
    // ignore
  }
  return "en";
}

export function AppContent() {
  const [lang, setLang] = useState<Lang>(detectDefaultLang);
  const t = lang === "en" ? en : hi;

  const handleSetLang = (next: Lang) => {
    setLang(next);
    try {
      localStorage.setItem("kamaisetu_lang", next);
    } catch {
      // ignore
    }
  };

  return (
    <AppShell
      t={t}
      lang={lang}
      onToggleLang={() => handleSetLang(lang === "en" ? "hi" : "en")}
    >
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<LandingScreen t={t} />} />
          <Route path="/login" element={<LoginPage t={t} />} />
          <Route path="/register" element={<RegisterPage t={t} />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage t={t} />} />
          <Route path="/reset-password" element={<ResetPasswordPage t={t} />} />
          <Route
            path="/onboarding"
            element={<OnboardingPage t={t} lang={lang} onLangChange={handleSetLang} />}
          />
          <Route path="/dashboard" element={<DashboardPage t={t} />} />
          <Route path="/earnings" element={<EarningsPage t={t} />} />
          <Route path="/expenses" element={<ExpensesPage t={t} />} />
          <Route path="/order-check" element={<OrderCheckPage t={t} />} />
          <Route path="/leak-detector" element={<LeakDetectorPage t={t} />} />
          <Route path="/heatmap" element={<HeatmapPage t={t} />} />
          <Route path="/ev-simulator" element={<EvSimulatorPage t={t} />} />
          <Route path="/reports" element={<ReportsPage t={t} />} />
          <Route path="/assistant" element={<AssistantPage t={t} />} />
          <Route
            path="/settings"
            element={
              <SettingsPage
                t={t}
                lang={lang}
                onToggleLang={() => setLang((prev) => (prev === "en" ? "hi" : "en"))}
              />
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage t={t} onLangChange={setLang} />
              </ProtectedRoute>
            }
          />
        </Routes>
      </Suspense>
    </AppShell>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <ToastProvider>
          <BrowserRouter>
            <AuthProvider>
              <AppContent />
            </AuthProvider>
          </BrowserRouter>
        </ToastProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}
