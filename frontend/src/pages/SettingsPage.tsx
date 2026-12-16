import { Download, Languages, Moon, SlidersHorizontal, Sun, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { Button, Card, LaneDivider, useToast } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import type { TranslationKeys } from "../i18n/en";
import { deleteAccountData, exportAccountData } from "../lib/api";

export function SettingsPage({
  t,
  lang,
  onToggleLang,
}: {
  t: TranslationKeys;
  lang: "en" | "hi";
  onToggleLang: () => void;
}) {
  const { theme, toggleTheme } = useTheme();
  const { accessToken, signOut } = useAuth();
  const { showToast } = useToast();

  const handleExport = async () => {
    if (!accessToken) {
      showToast("Sign in first to export your account data.", "warning");
      return;
    }
    try {
      const blob = await exportAccountData(accessToken);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "KamaiSetu_Data_Export.json";
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Export failed", "error");
    }
  };

  const handleDelete = async () => {
    if (!accessToken) return;
    if (!window.confirm(t.privacyControls.deleteConfirm)) return;
    try {
      await deleteAccountData(accessToken);
      showToast(t.privacyControls.deletedToast, "info");
      await signOut();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Deletion failed", "error");
    }
  };

  return (
    <div className="space-y-5">
      <Card size="standard">
        <h1 className="font-display text-2xl font-extrabold text-[#14213D] dark:text-white sm:text-3xl">
          {t.screens.settings.title}
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          {t.screens.settings.subtitle}
        </p>

        <LaneDivider />

        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="font-semibold">{t.onboardingForm.language}</div>
              <div className="text-xs text-slate-500">
                {lang === "en" ? "English" : "हिन्दी"}
              </div>
            </div>
            <Button
              variant="secondary"
              size="sm"
              icon={<Languages className="h-4 w-4" />}
              onClick={onToggleLang}
            >
              {t.language.toggleLabel}
            </Button>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="font-semibold">Theme</div>
              <div className="text-xs text-slate-500">
                {theme === "light" ? t.theme.light : t.theme.dark}
              </div>
            </div>
            <Button
              variant="secondary"
              size="sm"
              icon={theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
              onClick={toggleTheme}
            >
              {theme === "light" ? t.theme.dark : t.theme.light}
            </Button>
          </div>

          <div className="flex items-center justify-between gap-4 pt-2">
            <div>
              <div className="font-semibold">{t.screens.onboarding.title}</div>
              <div className="text-xs text-slate-500">{t.screens.onboarding.subtitle}</div>
            </div>
            <Link to="/onboarding">
              <Button variant="primary" size="sm" icon={<SlidersHorizontal className="h-4 w-4" />}>
                {t.common.openTool}
              </Button>
            </Link>
          </div>

          {accessToken && (
            <>
              <LaneDivider />
              <div className="flex flex-wrap gap-3">
                <Button
                  variant="secondary"
                  size="sm"
                  icon={<Download className="h-4 w-4" />}
                  onClick={() => void handleExport()}
                >
                  {t.privacyControls.exportBtn}
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  icon={<Trash2 className="h-4 w-4" />}
                  onClick={() => void handleDelete()}
                >
                  {t.privacyControls.deleteBtn}
                </Button>
              </div>
            </>
          )}
        </div>
      </Card>
    </div>
  );
}
