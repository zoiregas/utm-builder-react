// tests/setup.ts
import "@testing-library/jest-dom";
import { vi } from "vitest";

// ✅ Mock fetch for all tests (prevents invalid URL errors)
vi.stubGlobal("fetch", vi.fn(async () => {
  return new Response("country\nUnited States\nCanada");
}));

// ✅ Mock loadCountries() so UTMForm never runs the real loader
vi.mock("@/lib/loadCountries", () => ({
  loadCountries: vi.fn().mockResolvedValue([
    { subregion: "north_america", country: "United States" },
    { subregion: "north_america", country: "Canada" },
  ]),
}));

// ✅ Fix JSDOM missing ResizeObserver
class ResizeObserver {
  callback: ResizeObserverCallback;
  constructor(callback: ResizeObserverCallback) {
    this.callback = callback;
  }
  observe() {}
  unobserve() {}
  disconnect() {}
}

(globalThis as any).ResizeObserver = ResizeObserver;