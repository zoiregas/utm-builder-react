// lib/countryMap.ts
import type { CountryRecord } from "./loadCountries";

/**
 * Build region → countries map (etsCountryMap) AND
 * a deduped, normalized union list of all countries.
 *
 * This is designed to be E2E safe even if the CSV:
 *   ✅ contains duplicates
 *   ✅ contains missing sub_region values
 *   ✅ contains accidental empty rows
 *   ✅ contains unexpected whitespace
 *   ✅ is missing expected regions (map still forms correctly)
 */
export function buildCountryMaps(records: CountryRecord[]) {
  const etsCountryMap: Record<string, string[]> = {};
  const allCountriesSet = new Set<string>();

  for (const r of records) {
    // ✅ E2E safety: skip malformed rows
    if (!r || !r.original || !r.sub_region) {
      console.warn("⚠️ Skipping malformed CSV row:", r);
      continue;
    }

    const region = String(r.sub_region).trim();
    const country = String(r.original).trim();

    // ✅ Initialize region bucket if needed
    if (!etsCountryMap[region]) {
      etsCountryMap[region] = [];
    }

    // ✅ Add country to region bucket if not already present
    if (!etsCountryMap[region].includes(country)) {
      etsCountryMap[region].push(country);
    }

    // ✅ Add to global all-countries set
    allCountriesSet.add(country);
  }

  // ✅ Sort each region's country list alphabetically (stable UI)
  for (const region of Object.keys(etsCountryMap)) {
    etsCountryMap[region].sort((a, b) => a.localeCompare(b));
  }

  // ✅ Create globally deduped + sorted list
  const allCountries = Array.from(allCountriesSet).sort((a, b) =>
    a.localeCompare(b)
  );

  return {
    etsCountryMap, // region: [countries...]
    allCountries   // combined unique list
  };
}