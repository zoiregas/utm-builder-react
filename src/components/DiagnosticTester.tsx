// src/components/DiagnosticTester.tsx
import { useEffect } from "react";
import { loadCountries } from "@/lib/loadCountries";
import { buildCountryMaps } from "@/lib/countryMap";
import { getCountriesForSubRegion } from "@/lib/getCountriesForSubRegion";

export default function DiagnosticTester() {
  useEffect(() => {
    async function run() {
      console.group("🔍 UTM BUILDER DIAGNOSTICS");

      // 1) Test CSV loading
      console.log("1️⃣ Fetching CSV via loadCountries()...");
      const records = await loadCountries();
      console.log(`✅ Loaded ${records.length} rows from countries.csv`);
      console.log("Sample:", records.slice(0, 5));

      // 2) Build map directly
      console.log("2️⃣ Building ETS Country Map...");
      const { etsCountryMap } = buildCountryMaps(records);
      console.log("✅ Keys (sub_regions found):", Object.keys(etsCountryMap));

      // 3) Look up each major sub-region using helper
      const testRegions = [
        "europe",
        "africa",
        "andean",
        "apac",
        "astralasia",
        "caribbean",
        "centralAmerica",
        "china",
        "india",
        "korea",
        "mena",
        "northAmerica",
        "northASEAN",
        "otherLatinAmerica",
        "southASEAN",
        "southernCone",
        "All Countries",
      ];

      console.log("3️⃣ Testing getCountriesForSubRegion lookups...");

      for (const region of testRegions) {
        const list = await getCountriesForSubRegion(region);
        console.log(`✅ ${region}: ${list.length} countries`, list.slice(0, 10));
      }

      // 4) Null fallback
      console.log("4️⃣ Testing null fallback...");
      const fallback = await getCountriesForSubRegion(null);
      console.log("✅ null case →", fallback);

      console.log("✅ Diagnostics complete.");
      console.groupEnd();
    }

    run();
  }, []);

  return (
    <div
      style={{
        padding: "8px",
        background: "#f0f9ff",
        border: "1px solid #a7d8f5",
        borderRadius: 6,
        marginBottom: 16,
      }}
    >
      <p style={{ fontSize: 14, color: "#0369a1" }}>
        ✅ DiagnosticTester is running. Check your browser console for results.
      </p>
    </div>
  );
}