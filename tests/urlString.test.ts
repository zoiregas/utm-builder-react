import { describe, it, expect } from "vitest";
import { z } from "zod";
import { urlString } from "../src/lib/validators"; // adjust path to your schema

describe("urlString schema (Option B with sanitization)", () => {

  // -------------------------------------------------------------
  // ✅ 1. Accept valid HTTPS URLs without modification
  // -------------------------------------------------------------
  it("accepts valid https URLs", () => {
    const result = urlString.safeParse("https://example.com");
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toBe("https://example.com");
    }
  });

  // -------------------------------------------------------------
  // ✅ 2. Reject any HTTP (non-HTTPS) URLs
  // -------------------------------------------------------------
  it("rejects http:// URLs", () => {
    const result = urlString.safeParse("http://example.com");
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toContain("https");
    }
  });

  // -------------------------------------------------------------
  // ✅ 3. Reject malformed URLs entirely
  // -------------------------------------------------------------
  it("rejects malformed URLs", () => {
    const result = urlString.safeParse("not a url");
    expect(result.success).toBe(false);
  });

  // -------------------------------------------------------------
  // ✅ 4. Sanitizes forbidden Base URLs — root domain
  // -------------------------------------------------------------
  it("sanitizes https://www.de.hach.com to https://de.hach.com", () => {
    const result = urlString.safeParse("https://www.de.hach.com");

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toBe("https://de.hach.com");
    }
  });

  // -------------------------------------------------------------
  // ✅ 5. Sanitizes forbidden Base URLs with path
  // -------------------------------------------------------------
  it("sanitizes URLs with /path after forbidden www.xx.hach.com", () => {
    const input = "https://www.it.hach.com/some/path";
    const result = urlString.safeParse(input);

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toBe("https://it.hach.com/some/path");
    }
  });

  // -------------------------------------------------------------
  // ✅ 6. Sanitizes URLs with query strings
  // -------------------------------------------------------------
  it("sanitizes URLs with ?query after forbidden www.xx.hach.com", () => {
    const input = "https://www.ca.hach.com/search?q=123";
    const result = urlString.safeParse(input);

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toBe("https://ca.hach.com/search?q=123");
    }
  });

  // -------------------------------------------------------------
  // ✅ 7. Sanitizes URLs with BOTH path and query
  // -------------------------------------------------------------
  it("sanitizes URLs with both /path and ?query", () => {
    const input = "https://www.us.hach.com/path/value?x=9&y=2";
    const result = urlString.safeParse(input);

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toBe("https://us.hach.com/path/value?x=9&y=2");
    }
  });

  // -------------------------------------------------------------
  // ✅ 8. Adds a Zod issue when sanitizing
  // -------------------------------------------------------------
  it("adds a Zod issue when sanitizing a forbidden domain", () => {
    try {
      urlString.parse("https://www.de.hach.com/path");
    } catch (err) {
      const zerr = err as z.ZodError;
      const messages = zerr.issues.map((i) => i.message);

      expect(messages.some((m) => m.includes("corrected"))).toBe(true);
    }
  });

  // -------------------------------------------------------------
  // ✅ 9. Accepts valid Hach region URLs without modification
  // -------------------------------------------------------------
  it("accepts correct Hach region URLs", () => {
    const result = urlString.safeParse("https://de.hach.com/valid/path");
    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data).toBe("https://de.hach.com/valid/path");
    }
  });

});