// lib/getCountriesForSubRegion.ts

import { loadCountries } from "./loadCountries";
import { buildCountryMaps } from "./countryMap";

let etsCountryMap: Record<string, string[]> | null = null;

async function ensureMapsLoaded() {
  if (!etsCountryMap) {
    console.log("🔵 ensureMapsLoaded(): etsCountryMap is NULL → loading CSV...");

    const records = await loadCountries();
    
// 🔥 DIAGNOSTIC: dump the actual keys in the parsed header
console.log("🔬 Actual CSV field names:", Object.keys(records[0] || {}));
console.log("🔍 Raw header stringified:", JSON.stringify(Object.keys(records[0] || {})));


    console.log("✅ CSV Loaded:", records.length, "rows");
    console.log("Sample row:", records[0]);

    const maps = buildCountryMaps(records);

    console.log("✅ buildCountryMaps() returned keys:", Object.keys(maps.etsCountryMap));

    etsCountryMap = maps.etsCountryMap;

    if (!etsCountryMap || Object.keys(etsCountryMap).length === 0) {
      console.error("❌ etsCountryMap EMPTY — check CSV or buildCountryMaps()");
    }
  } else {
    console.log("🔵 ensureMapsLoaded(): etsCountryMap already loaded, skipping.");
  }
}

export async function getCountriesForSubRegion(subRegion: string | null) {
  console.log("🔵 getCountriesForSubRegion() called with:", subRegion);

  await ensureMapsLoaded();

  if (!subRegion) {
    console.log("⚠️ No subRegion provided → returning All Countries");
    return etsCountryMap!["All Countries"] ?? ["All Countries"];
  }

  if (etsCountryMap![subRegion]) {
    console.log(`✅ Subregion found: "${subRegion}" →`, etsCountryMap![subRegion].length, "countries");
    return etsCountryMap![subRegion];
  }

  console.warn(`⚠️ Subregion "${subRegion}" NOT found in etsCountryMap keys:`, Object.keys(etsCountryMap!));
  console.warn("⚠️ Falling back to All Countries");

  return etsCountryMap!["All Countries"] ?? ["All Countries"];
}