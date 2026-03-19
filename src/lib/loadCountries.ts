// lib/loadCountries.ts
import Papa, { type ParseResult } from "papaparse";

export interface CountryRecord {
  normalized: string;
  original: string;
  sub_region: string;
}

export async function loadCountries(): Promise<CountryRecord[]> {
  const res = await fetch("/data/countries.csv");
  let text = await res.text();

  
 // ✅ Remove UTF‑8 BOM if present
  text = text.replace(/^\uFEFF/, "");

  const parsed: ParseResult<CountryRecord> = Papa.parse(text, {
    header: true,
    skipEmptyLines: true,
  });

  return parsed.data;
}