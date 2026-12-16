import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import App from "./App";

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

    render(<App />);
    expect(screen.getByText(/Har Kamai Ka Asli Hisaab/i)).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("API Connected")).toBeInTheDocument();
    });

    vi.unstubAllGlobals();
  });
});
