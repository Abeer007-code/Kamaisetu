import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { ToastProvider } from "./components/ui";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { AppContent } from "./App";

function renderAt(route: string) {
  return render(
    <ThemeProvider>
      <ToastProvider>
        <MemoryRouter initialEntries={[route]}>
          <AuthProvider>
            <AppContent />
          </AuthProvider>
        </MemoryRouter>
      </ToastProvider>
    </ThemeProvider>
  );
}

describe("App routes & design system", () => {
  it("renders Landing and shows API Connected when health succeeds", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          status: "ok",
          service: "KamaiSetu API",
          version: "0.1.0",
          environment: "development",
          timestamp: "2026-12-16T00:00:00Z",
        }),
      })
    );

    renderAt("/");
    expect(screen.getAllByText(/Har Kamai Ka Asli Hisaab/i).length).toBeGreaterThan(0);

    await waitFor(() => {
      expect(screen.getByText("API Connected")).toBeInTheDocument();
    });

    vi.unstubAllGlobals();
  });

  it("redirects unauthenticated /profile to /login", async () => {
    renderAt("/profile");
    await waitFor(() => {
      expect(screen.getByText("Rider Login")).toBeInTheDocument();
    });
  });

  it("renders every core module route cleanly", () => {
    const routes: Array<[string, string]> = [
      ["/onboarding", "Vehicle & Shift Setup"],
      ["/dashboard", "Rider Profit Meter"],
      ["/earnings", "Upload Payout Screenshot (OCR)"],
      ["/expenses", "Expenses & Work Sessions"],
      ["/order-check", "Order Check"],
      ["/leak-detector", "Dead-Mile & Waiting Detector"],
      ["/heatmap", "Net Profit Heatmap"],
      ["/ev-simulator", "Petrol vs. EV Simulator"],
      ["/reports", "Monthly PDF Reports"],
      ["/assistant", "KamaiSetu AI Assistant"],
      ["/settings", "App Settings"],
    ];

    for (const [path, heading] of routes) {
      const { unmount } = renderAt(path);
      expect(screen.getByRole("heading", { name: heading })).toBeInTheDocument();
      unmount();
    }
  });
});
