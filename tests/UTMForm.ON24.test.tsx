import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import UTMForm from "../src/components/UTMForm/UTMForm";
import React from "react";
import * as urlBuilder from "../src/lib/url";
import * as on24 from "../src/lib/on24";

// ✅ Mock clipboard API
Object.assign(navigator, {
  clipboard: {
    writeText: vi.fn(),
  },
});
// ✅ Mock loadCountries
vi.mock("@/lib/loadCountries", () => ({
  loadCountries: vi.fn().mockResolvedValue([]),
}));

describe("ON24 Webinar Copy Button", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("is disabled until required ON24 fields are filled", () => {
    render(<UTMForm />);

    const btn = screen.getByRole("button", { name: /on24/i });
    expect(btn).toBeDisabled();
  });

  it("enables the ON24 button when utm_source, utm_medium, utm_campaign are filled by the user", () => {
    render(<UTMForm />);

    fireEvent.change(screen.getByLabelText(/source/i), {
      target: { value: "email" },
    });
    fireEvent.change(screen.getByLabelText(/medium/i), {
      target: { value: "paid" },
    });
    fireEvent.change(screen.getByLabelText(/campaign/i), {
      target: { value: "launch" },
    });

    const btn = screen.getByRole("button", { name: /on24/i });
    expect(btn).toBeEnabled();
  });

  it("copies a cleaned ON24-safe URL to clipboard", async () => {
    const mockFullUrl =
      "https://example.com?utm_source=email&utm_medium=paid&utm_campaign=launch&utm_mcc=III&utm_region=emea&utm_term=hello";

    const mockCleanedUrl =
      "https://example.com/?utm_source=email&utm_medium=paid&utm_campaign=launch&utm_term=hello";

    // ✅ mock main UTM URL generator
    vi.spyOn(urlBuilder, "buildUtmUrl").mockReturnValue(mockFullUrl);

    // ✅ mock ON24 cleaner
    vi.spyOn(on24, "buildOn24Url").mockReturnValue(mockCleanedUrl);

    render(<UTMForm />);

    // ✅ Fill allowed fields
    fireEvent.change(screen.getByLabelText(/source/i), {
      target: { value: "email" },
    });
    fireEvent.change(screen.getByLabelText(/medium/i), {
      target: { value: "paid" },
    });
    fireEvent.change(screen.getByLabelText(/campaign/i), {
      target: { value: "launch" },
    });

    // ✅ Fill some unsupported fields (they must be removed in ON24 output)
    fireEvent.change(screen.getByLabelText(/term/i), {
      target: { value: "hello" },
    });
    fireEvent.click(screen.getByLabelText(/MCC/i)); // optional if MCC checkbox appears

    const btn = screen.getByRole("button", { name: /on24/i });
    expect(btn).toBeEnabled();

    fireEvent.click(btn);

    expect(urlBuilder.buildUtmUrl).toHaveBeenCalled();
    expect(on24.buildOn24Url).toHaveBeenCalledWith(mockFullUrl);

    // ✅ clipboard receives only CLEANED url
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith(mockCleanedUrl);
  });
});