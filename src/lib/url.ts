// src/lib/url.ts
import type { FormValues } from './schema';


function resolveBranchCode(
  union: FormValues["utm_branch_code"]
): string | undefined {
  if (!union) return undefined;

  if (union.mode === "category") {
    if (!union.category) return undefined;
    return union.category;
  }

  if (union.mode === "number") {
    // ✅ Ignore unfilled numeric mode (NaN)
    if (typeof union.numericCode !== "number" || Number.isNaN(union.numericCode)) {
      return undefined;
    }
    return String(union.numericCode);
  }

  return undefined;
}


function normalizeBaseUrl(raw: string): string {
  // Normalize common HTML-escaped ampersands that appear when users paste URLs from CMS/HTML.
  // We do TWO passes to safely collapse double-escaped sequences like "&amp;amp;" → "&"
  // without over-decoding unrelated entities.
  let s = raw.trim();
  s = s.replaceAll('&amp;', '&');      // first pass
  s = s.replaceAll('&amp;', '&');      // second pass (handles "&amp;amp;")
  return s;
}
 


export function buildUtmUrl(values: FormValues): string {
  
 const base = normalizeBaseUrl(values.baseUrl);
  const url = new URL(base);


  // Lowercase hostname only (do NOT change pathname casing)
  url.hostname = url.hostname.toLowerCase();

  // Normalize UTM values (lowercase is common)
  const set = (k: string, v?: string) => {
    if (typeof v === 'string' && v.trim().length > 0) {
      url.searchParams.set(k, v.trim().toLowerCase());
    }
  };
  const pad2 = (n: number) => String(n).padStart(2, '0');
  if (values.utm_launch_month) {
    const m = parseInt(values.utm_launch_month, 10);
    if (m >= 1 && m <= 12) url.searchParams.set('utm_launch_month', pad2(m));
  }
  if (values.utm_launch_year) {
    const y = values.utm_launch_year.replace(/\D/g, '');
    if (y.length === 4) url.searchParams.set('utm_launch_year', y);

  }
 
  set('utm_source', values.utm_source);
  set('utm_medium', values.utm_medium);
  set('utm_intent', values.utm_intent);
  set('utm_campaign', values.utm_campaign);
  set('utm_effort_type', values.utm_effort_type);
  set('utm_region', values.utm_region);
  set('utm_language', values.utm_language);
  set('utm_sub_region', values.utm_sub_region);
  set('utm_country', values.utm_country);

  set('utm_term', values.utm_term);
  set('utm_content', values.utm_content);
  set('utm_promotional_code', values.utm_promotional_code);
  set('utm_major', values.utm_major);
  set('utm_product_line', values.utm_product_line);

  
// ✅ MCC is an array → join it
if (Array.isArray(values.utm_mcc) && values.utm_mcc.length > 0) {
  const joined = values.utm_mcc.join(',');
  set('utm_mcc', joined);
}

  set('utm_branch_code', resolveBranchCode(values.utm_branch_code));

  return url.toString();
}
/**
 * buildUtmUrl()
 * -------------------------------------------------------
 * Constructs a fully encoded UTM URL from validated form
 * values. Assumes all values have passed Zod validation.
 *
 * Notes:
 * - Uses the native URL API to avoid manual string
 *   concatenation and ensure proper encoding.
  * - Hostname is lowercased; pathname casing is preserved.
 * - Launch month/year are sanitized earlier to avoid issues
 *   with user input, locale formats, or stray characters.
 * - Optional fields are only appended when present.
 * - MCC, major, effort types, and other controlled vocab
 *   fields pull from taxonomy-based enums to ensure
 *   consistency across the app.
 *
 * Params:
 *   values: FormValues
 *
 * Returns:
 *   A complete URL string with all applicable UTM params.
 *
 * Example:
 *   https://example.com?utm_source=email&utm_campaign=launch
 * -------------------------------------------------------
 */