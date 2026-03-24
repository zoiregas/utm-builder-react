// lib/getCountriesForSubRegion.ts

import { loadCountries } from "./loadCountries";
import { buildCountryMaps } from "./countryMap";

let etsCountryMap: Record<string, string[]> | null = null;
let allCountries: string[] | null = null;

/**
 * Ensures CSV is loaded and maps are built.
 */
async function ensureMapsLoaded() {
  if (etsCountryMap && allCountries) return;

  const records = await loadCountries();
  const maps = buildCountryMaps(records);

  etsCountryMap = maps.etsCountryMap;
  allCountries = maps.allCountries;

  if (!etsCountryMap || !allCountries) {
    console.error("❌ Failed to initialize country maps from CSV.");
  }
}

/**
 * Returns the list of countries for a given sub-region.
 * Behavior:
 *  ✅ subRegion is null → return ALL countries
 *  ✅ subRegion exists → return its countries
 *  ✅ unknown value → return ALL countries
 */
export async function getCountriesForSubRegion(subRegion: string | null) {
  await ensureMapsLoaded();

  // ✅ No sub-region → All Countries
  if (!subRegion) {
    return [];
  }

  // ✅ Exact match (Option B sub_region keys)
  const list = etsCountryMap![subRegion];

  if (list) {
    return list;
  }

  // ✅ Unknown → All Countries fallback
  console.warn(
    `⚠️ Subregion "${subRegion}" not found in CSV. Falling back to All Countries.`
  );

  return allCountries ?? [];
}
