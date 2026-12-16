import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { AuthProvider } from "./context/AuthContext";
import { AppContent } from "./App";

describe("App", () => {
  it("renders KamaiSetu branding and shows API Connected when health succeeds", async () => {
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

    render(
      <MemoryRouter initialEntries={["/"]}>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </MemoryRouter>
    );
    expect(screen.getByText(/Har Kamai Ka Asli Hisaab/i)).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("API Connected")).toBeInTheDocument();
    });

    vi.unstubAllGlobals();
  });

  it("redirects unauthenticated access to /profile toward /login", async () => {
    render(
      <MemoryRouter initialEntries={["/profile"]}>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText("Rider Login")).toBeInTheDocument();
    });
  });
});
