/* src/lib/url.test.ts */
import { describe, it, expect } from "vitest";
import { buildUtmUrl } from "../src/lib/url";
import { schema } from "@/lib/schema";

// ✅ Zod test helpers (V3-safe)
import {
  expectSuccess,
  expectFailure,
  expectErrorMessage,
} from "./test-utils/zod";

// ✅ Helper: "no branch code selected"
const NONE = undefined;

// ✅ Shared baseline object for tests
const base = {
  baseUrl: "https://example.com/page",
  utm_source: "google",
  utm_medium: "cpc",
  utm_campaign: "launch",
  utm_effort_type: "test",
  utm_region: "na",
  utm_language: "en",
  utm_sub_region: "",
  utm_country: "",
  utm_launch_month: "1",
  utm_launch_year: "2026",
  utm_term: "",
  utm_content: "",
  utm_promotional_code: "",
  utm_major: "",
  utm_product_line: "",
  utm_mcc: "",
};

//
// ───────────────────────────────────────────────
// 1) HTML ENTITY & QUERY PRESERVATION
// ───────────────────────────────────────────────
//
it("decodes &amp;amp;amp; in baseUrl to prevent amp;key params", () => {
  const url = buildUtmUrl({
    baseUrl:
      "https://mx.hach.com/.../product?id=62337712993&amp;amp;amp;callback=pf",
    utm_source: "GOOGLE",
    utm_medium: "",
    utm_campaign: "",
    utm_effort_type: "",
    utm_region: "",
    utm_language: "",
    utm_sub_region: "",
    utm_country: "",
    utm_launch_month: "",
    utm_launch_year: "",
    utm_term: "",
    utm_content: "",
    utm_promotional_code: "",
    utm_major: "",
    utm_product_line: "",
    utm_mcc: "",
    utm_branch_code: NONE,
  });

  const parsed = new URL(url);

  expect(parsed.searchParams.get("id")).toBe("62337712993");
  expect(parsed.searchParams.get("callback")).toBeNull();
  expect(parsed.searchParams.get("amp;callback")).toBe("pf");
  expect(parsed.searchParams.get("utm_source")).toBe("google");
});

it("preserves existing query and appends UTM params", () => {
  const url = buildUtmUrl({
    baseUrl:
      "https://mx.hach.com/.../product?id=62337712993&amp;amp;amp;callback=pf",
    utm_source: "GOOGLE",
    utm_medium: "",
    utm_campaign: "",
    utm_effort_type: "",
    utm_region: "",
    utm_language: "",
    utm_sub_region: "",
    utm_country: "",
    utm_launch_month: "",
    utm_launch_year: "",
    utm_term: "",
    utm_content: "",
    utm_promotional_code: "",
    utm_major: "",
    utm_product_line: "",
    utm_mcc: "",
    utm_branch_code: NONE,
  });

  expect((url.match(/\?/g) || []).length).toBe(1);

  const parsed = new URL(url);
  expect(parsed.searchParams.get("id")).toBe("62337712993");
  expect(parsed.searchParams.get("callback")).toBeNull();
  expect(parsed.searchParams.get("utm_source")).toBe("google");
});

it("appends utm params when baseUrl already has '?'", () => {
  const url = buildUtmUrl({
    baseUrl: "https://example.com/page?VendorParam=KeepThisCase",
    utm_source: "GOOGLE",
    utm_medium: "",
    utm_campaign: "",
    utm_effort_type: "",
    utm_region: "",
    utm_language: "",
    utm_sub_region: "",
    utm_country: "",
    utm_launch_month: "",
    utm_launch_year: "",
    utm_term: "",
    utm_content: "",
    utm_promotional_code: "",
    utm_major: "",
    utm_product_line: "",
    utm_mcc: "",
    utm_branch_code: NONE,
  });

  expect((url.match(/\?/g) || []).length).toBe(1);

  const parsed = new URL(url);
  expect(parsed.searchParams.get("VendorParam")).toBe("KeepThisCase");
  expect(parsed.searchParams.get("utm_source")).toBe("google");
});

//
// ───────────────────────────────────────────────
// 2) CASING RULES
// ───────────────────────────────────────────────
//
describe("buildUtmUrl – casing behavior", () => {
  it("lowercases hostname and UTM values", () => {
    const url = buildUtmUrl({
      baseUrl: "HTTPS://EXAMPLE.COM/Some/Path",

      utm_source: "GoOgLe",
      utm_medium: "EMAIL",
      utm_campaign: "Spring_Launch",
      utm_effort_type: "Variant_A",
      utm_region: "NA",
      utm_language: "EN",
      utm_sub_region: "NorthWest",
      utm_country: "US",

      utm_launch_month: "11",
      utm_launch_year: "2026",

      utm_term: "BIG_TERM",
      utm_content: "HERO-BANNER",
      utm_promotional_code: "SAVE20",
      utm_major: "MAJORX",
      utm_product_line: "LINEABC",
      utm_mcc: "IIB",

      utm_branch_code: {
        mode: "number",
        numericCode: 42,
        category: undefined,
      },
    });

    const parsed = new URL(url);

    expect(parsed.hostname).toBe("example.com");
    expect(parsed.pathname).toBe("/Some/Path");

    expect(parsed.searchParams.get("utm_source")).toBe("google");
    expect(parsed.searchParams.get("utm_medium")).toBe("email");
    expect(parsed.searchParams.get("utm_campaign")).toBe("spring_launch");
    expect(parsed.searchParams.get("utm_effort_type")).toBe("variant_a");

    expect(parsed.searchParams.get("utm_branch_code")).toBe("42");
  });

  it("does NOT lowercase non-UTM query params", () => {
    const url = buildUtmUrl({
      baseUrl: "https://example.com/page?VendorParam=KeepThisCase",
      utm_source: "GOOGLE",
      utm_medium: "",
      utm_campaign: "",
      utm_effort_type: "",
      utm_region: "",
      utm_language: "",
      utm_sub_region: "",
      utm_country: "",
      utm_launch_month: "",
      utm_launch_year: "",
      utm_term: "",
      utm_content: "",
      utm_promotional_code: "",
      utm_major: "",
      utm_product_line: "",
      utm_mcc: "",
      utm_branch_code: NONE,
    });

    const parsed = new URL(url);

    expect(parsed.searchParams.get("utm_source")).toBe("google");
    expect(parsed.searchParams.get("VendorParam")).toBe("KeepThisCase");
  });
});

//
// ───────────────────────────────────────────────
// 3) NUMERIC MODE – PLACEHOLDER BEHAVIOR
// ───────────────────────────────────────────────
//
it("removes utm_branch_code when numericCode = NaN (placeholder)", () => {
  const simulated = {
    ...base,
    utm_branch_code: {
      mode: "number",
      numericCode: NaN,
      category: undefined,
    },
  };

  const url = buildUtmUrl(simulated as any);
  const parsed = new URL(url);

  expect(parsed.searchParams.has("utm_branch_code")).toBe(false);
});

//
// ───────────────────────────────────────────────
// 4) BRANCH CODE UNION BEHAVIOR
// ───────────────────────────────────────────────
//
describe("BranchCodeField – Zod union behavior", () => {
  it("accepts NONE mode", () => {
    const parsed = schema.safeParse({
      ...base,
      utm_branch_code: undefined,
    });

    expect(parsed.success).toBe(true);
  });

  it("accepts CATEGORY mode", () => {
    const parsed = schema.safeParse({
      ...base,
      utm_branch_code: {
        mode: "category",
        category: "agri",
        numericCode: undefined,
      },
    });

    expect(parsed.success).toBe(true);
  });

  it("accepts NUMBER mode (valid number)", () => {
    const parsed = schema.safeParse({
      ...base,
      utm_branch_code: {
        mode: "number",
        numericCode: 42,
        category: undefined,
      },
    });

    expect(parsed.success).toBe(true);
  });

  it("rejects NUMBER mode when numericCode = NaN", () => {
    const result = schema.safeParse({
      ...base,
      utm_branch_code: {
        mode: "number",
        numericCode: NaN,
        category: undefined,
      },
    });

    expect(result.success).toBe(false);
  });

  it("rejects mixed invalid modes", () => {
    const result = schema.safeParse({
      ...base,
      utm_branch_code: {
        mode: "category",
        category: "agri",
        numericCode: 123,
      },
    });

    expect(result.success).toBe(false);
  });
});

//
// ───────────────────────────────────────────────
// 5) LENGTH tests (Zod-only enforcement)
// ───────────────────────────────────────────────
//
describe("Zod length validation for free UTM fields", () => {
  it("accepts values at max length", () => {
    const parsed = schema.shape.utm_term.safeParse("a".repeat(64));
    expect(parsed.success).toBe(true);
  });

  it("rejects values exceeding max length", () => {
    const result = schema.shape.utm_term.safeParse("a".repeat(65));
    expectErrorMessage(result, /64 characters or fewer/);
  });

  it("rejects promotional code longer than 32 characters", () => {
    const result = schema.shape.utm_promotional_code.safeParse(
      "a".repeat(33)
    );
    expectErrorMessage(result, /32 characters or fewer/);
  });
});

//
// ───────────────────────────────────────────────
// 6) PATTERN tests
// ───────────────────────────────────────────────
//
describe("Zod pattern validation for free UTM fields", () => {
  const validValues = ["abc", "ABC123", "a_b-c", "____", "----", "a1_b2"];
  const invalidValues = [
    "hello world",
    "color: red;",
    "!",
    "@",
    "#",
    "😎",
    "white space",
  ];

  validValues.forEach((value) => {
    it(`accepts valid token: "${value}"`, () => {
      const parsed = schema.shape.utm_term.safeParse(value);
      expect(parsed.success).toBe(true);
    });
  });

  invalidValues.forEach((value) => {
    it(`rejects invalid token: "${value}"`, () => {
      const result = schema.shape.utm_term.safeParse(value);
      expectFailure(result);
      expectErrorMessage(result, /letters, numbers, hyphens|underscores/i);
    });
  });
});

//
// ───────────────────────────────────────────────
// 7) OPTIONAL-FIELD behavior
// ───────────────────────────────────────────────
//
describe("Optional UTM fields accept empty string & undefined", () => {
  it("accepts empty string", () => {
    const parsed = schema.shape.utm_term.safeParse("");
    expect(parsed.success).toBe(true);
  });

  it("accepts undefined", () => {
    const parsed = schema.shape.utm_term.safeParse(undefined);
    expect(parsed.success).toBe(true);
  });
});

//
// ───────────────────────────────────────────────
// 8) CATEGORY-SPECIFIC LENGTH tests
// ───────────────────────────────────────────────
//
describe("Shorter-length fields", () => {
  it("utm_major rejects values > 32 chars", () => {
    const result = schema.shape.utm_major.safeParse("a".repeat(33));
    expectFailure(result);
  });

  it("utm_major accepts values <= 32 chars", () => {
    const parsed = schema.shape.utm_major.safeParse("a".repeat(32));
    expect(parsed.success).toBe(true);
  });
});
// NOTE: Region 'value' fields intentionally use "+" for multi-word regions.
//
// ───────────────────────────────────────────────
// 8) REGION tests
// ───────────────────────────────────────────────
//