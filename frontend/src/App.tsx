import { MotionConfig } from "framer-motion";
import { useState } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AppShell } from "./components/AppShell";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { ToastProvider } from "./components/ui";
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
import { LandingScreen, ModulePlaceholderScreen } from "./pages/ModuleScreens";
import { ProfilePage } from "./pages/ProfilePage";

type Lang = "en" | "hi";

export function AppContent() {
  const [lang, setLang] = useState<Lang>("en");
  const t = lang === "en" ? en : hi;

  return (
    <AppShell
      t={t}
      lang={lang}
      onToggleLang={() => setLang((prev) => (prev === "en" ? "hi" : "en"))}
    >
      <Routes>
        <Route path="/" element={<LandingScreen t={t} />} />
        <Route path="/login" element={<LoginPage t={t} />} />
        <Route path="/register" element={<RegisterPage t={t} />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage t={t} />} />
        <Route path="/reset-password" element={<ResetPasswordPage t={t} />} />
        <Route
          path="/onboarding"
          element={
            <ModulePlaceholderScreen
              title={t.screens.onboarding.title}
              subtitle={t.screens.onboarding.subtitle}
              emptyTitle={t.common.emptyTitle}
              emptyDesc={t.common.emptyDesc}
              actionLabel={t.nav.dashboard}
              actionTo="/dashboard"
            />
          }
        />
        <Route
          path="/dashboard"
          element={
            <ModulePlaceholderScreen
              title={t.screens.dashboard.title}
              subtitle={t.screens.dashboard.subtitle}
              emptyTitle={t.common.emptyTitle}
              emptyDesc={t.common.emptyDesc}
              actionLabel={t.nav.earnings}
              actionTo="/earnings"
            />
          }
        />
        <Route
          path="/earnings"
          element={
            <ModulePlaceholderScreen
              title={t.screens.earnings.title}
              subtitle={t.screens.earnings.subtitle}
              emptyTitle={t.common.emptyTitle}
              emptyDesc={t.common.emptyDesc}
              actionLabel={t.nav.orderCheck}
              actionTo="/order-check"
            />
          }
        />
        <Route
          path="/expenses"
          element={
            <ModulePlaceholderScreen
              title={t.screens.expenses.title}
              subtitle={t.screens.expenses.subtitle}
              emptyTitle={t.common.emptyTitle}
              emptyDesc={t.common.emptyDesc}
              actionLabel={t.nav.dashboard}
              actionTo="/dashboard"
            />
          }
        />
        <Route
          path="/order-check"
          element={
            <ModulePlaceholderScreen
              title={t.screens.orderCheck.title}
              subtitle={t.screens.orderCheck.subtitle}
              emptyTitle={t.common.emptyTitle}
              emptyDesc={t.common.emptyDesc}
              actionLabel={t.nav.dashboard}
              actionTo="/dashboard"
            />
          }
        />
        <Route
          path="/leak-detector"
          element={
            <ModulePlaceholderScreen
              title={t.screens.leakDetector.title}
              subtitle={t.screens.leakDetector.subtitle}
              emptyTitle={t.common.emptyTitle}
              emptyDesc={t.common.emptyDesc}
              actionLabel={t.nav.dashboard}
              actionTo="/dashboard"
            />
          }
        />
        <Route
          path="/heatmap"
          element={
            <ModulePlaceholderScreen
              title={t.screens.heatmap.title}
              subtitle={t.screens.heatmap.subtitle}
              emptyTitle={t.common.emptyTitle}
              emptyDesc={t.common.emptyDesc}
              actionLabel={t.nav.dashboard}
              actionTo="/dashboard"
            />
          }
        />
        <Route
          path="/ev-simulator"
          element={
            <ModulePlaceholderScreen
              title={t.screens.evSimulator.title}
              subtitle={t.screens.evSimulator.subtitle}
              emptyTitle={t.common.emptyTitle}
              emptyDesc={t.common.emptyDesc}
              actionLabel={t.nav.dashboard}
              actionTo="/dashboard"
            />
          }
        />
        <Route
          path="/reports"
          element={
            <ModulePlaceholderScreen
              title={t.screens.reports.title}
              subtitle={t.screens.reports.subtitle}
              emptyTitle={t.common.emptyTitle}
              emptyDesc={t.common.emptyDesc}
              actionLabel={t.nav.dashboard}
              actionTo="/dashboard"
            />
          }
        />
        <Route
          path="/assistant"
          element={
            <ModulePlaceholderScreen
              title={t.screens.assistant.title}
              subtitle={t.screens.assistant.subtitle}
              emptyTitle={t.common.emptyTitle}
              emptyDesc={t.common.emptyDesc}
              actionLabel={t.nav.dashboard}
              actionTo="/dashboard"
            />
          }
        />
        <Route
          path="/settings"
          element={
            <ModulePlaceholderScreen
              title={t.screens.settings.title}
              subtitle={t.screens.settings.subtitle}
              emptyTitle={t.common.emptyTitle}
              emptyDesc={t.common.emptyDesc}
              actionLabel={t.nav.onboarding}
              actionTo="/onboarding"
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
