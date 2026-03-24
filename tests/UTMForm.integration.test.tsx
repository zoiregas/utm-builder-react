/** tests/UTMForm.integration.test.tsx
 * Full integration test for Sub‑Region → Country UI behavior.
 */
/**
 * Integration test for Sub‑Region → Country behavior in UTMForm
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import UTMForm from "../src/components/UTMForm/UTMForm";
import { mockCsv } from "./__mocks__/countries.csv";

// ✅ Mock CSV fetch
global.fetch = vi.fn(() =>
  Promise.resolve({
    text: () => Promise.resolve(mockCsv),
  })
) as any;

// ✅ Quiet console noise
vi.spyOn(console, "warn").mockImplementation(() => {});
vi.spyOn(console, "error").mockImplementation(() => {});
vi.spyOn(console, "log").mockImplementation(() => {});

describe("UTMForm Sub‑Region → Country integration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const setup = async () => {
    render(<UTMForm />);
    
return {
  subregion: await screen.findByLabelText(/Sub-region/i),
  country: await screen.findByLabelText(/Country/i),
};

  };

  // ---------------------------------------------------------
  // ✅ TEST 1 — Default state = All Countries list available
  // ---------------------------------------------------------
  it("shows All Countries by default", async () => {
    const { country } = await setup();

    await waitFor(() => {
      const allOption = within(country).getByRole("option", { name: "All Countries" });
      expect(allOption).toBeInTheDocument();
    });
  });

  // ---------------------------------------------------------
  // ✅ TEST 2 — Europe → correct options
  // ---------------------------------------------------------
  it("selecting 'europe' populates Europe countries", async () => {
    const { subregion, country } = await setup();

    fireEvent.change(subregion, { target: { value: "europe" } });

    await waitFor(() => {
      expect(
        within(country).getByRole("option", { name: "Andorra" })
      ).toBeInTheDocument();

      expect(
        within(country).getByRole("option", { name: "Albania" })
      ).toBeInTheDocument();
    });
  });

  // ---------------------------------------------------------
  // ✅ TEST 3 — China → correct options (FIXED: no duplicate matching)
  // ---------------------------------------------------------
  it("selecting 'china' populates China countries", async () => {
    const { subregion, country } = await setup();

    fireEvent.change(subregion, { target: { value: "china" } });

    await waitFor(() => {
      expect(
        within(country).getByRole("option", { name: "China" })
      ).toBeInTheDocument();

      expect(
        within(country).getByRole("option", { name: "Hong Kong" })
      ).toBeInTheDocument();
    });
  });

  // ---------------------------------------------------------
  // ✅ TEST 4 — Clearing Sub‑Region → All Countries list restored
  // ---------------------------------------------------------
  it("clearing sub‑region resets Countries to All Countries", async () => {
    const { subregion, country } = await setup();

    // Step 1: choose Africa
    fireEvent.change(subregion, { target: { value: "africa" } });

    await waitFor(() => {
      expect(
        within(country).getByRole("option", { name: "Angola" })
      ).toBeInTheDocument();
    });

    // Step 2: clear subregion
    fireEvent.change(subregion, { target: { value: "" } });

    await waitFor(() => {
      // Should be from union of all mock countries
      expect(
        within(country).getByRole("option", { name: "Andorra" })
      ).toBeInTheDocument();

        expect(
        within(country).getByRole("option", { name: "China" })
      ).toBeInTheDocument();

      expect(
        within(country).getByRole("option", { name: "Angola" })
      ).toBeInTheDocument();
    });
  });

  // ---------------------------------------------------------
  // ✅ TEST 5 — Switching Sub‑Region updates Country list
  // ---------------------------------------------------------
  it("changing sub‑region updates Country list accordingly", async () => {
    const { subregion, country } = await setup();

    fireEvent.change(subregion, { target: { value: "europe" } });

   // No waitFor needed — findBy* waits automatically
expect(
  await within(country).findByRole("option", { name: "Andorra" })
).toBeInTheDocument();

expect(
  await within(country).findByRole("option", { name: "China" })
).toBeInTheDocument();

expect(
  await within(country).findByRole("option", { name: "Angola" })
).toBeInTheDocument();

    fireEvent.change(subregion, { target: { value: "apac" } });

    await waitFor(() => {
      expect(
        within(country).getByRole("option", { name: "Bhutan" })
      ).toBeInTheDocument();

      expect(
        within(country).getByRole("option", { name: "Niue" })
      ).toBeInTheDocument();
    });
  });

  // ---------------------------------------------------------
  // ✅ TEST 6 — Clearing Country does NOT clear Sub‑Region
  // ---------------------------------------------------------
  it("clearing Country does NOT clear Sub‑Region", async () => {
    const { subregion, country } = await setup();

    fireEvent.change(subregion, { target: { value: "china" } });

    await waitFor(() => {
      expect(
        within(country).getByRole("option", { name: "China" })
      ).toBeInTheDocument();
    });

    // Select a country
    fireEvent.change(country, { target: { value: "China" } });

    // Clear it
    fireEvent.change(country, { target: { value: "" } });

    await waitFor(() => {
      expect(subregion).toHaveValue("china");
      expect(country).toHaveValue("");
    });
  });
});