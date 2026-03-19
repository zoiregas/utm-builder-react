// lib/countryMap.ts
import { type CountryRecord } from "./loadCountries";

export function buildCountryMaps(records: CountryRecord[]) {
  const byRegion: Record<string, string[]> = {};
  const allCountries: string[] = [];

  for (const r of records) {
    if (r.sub_region === "All Countries") {
      allCountries.push(r.original);
      continue;
    }

    if (!byRegion[r.sub_region]) {
      byRegion[r.sub_region] = [];
    }
    byRegion[r.sub_region].push(r.original);
  }

  return {
    byRegion,
    allCountries,
  };
}