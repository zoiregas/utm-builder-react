// branchCodesAsync.ts
// Async expansion of 0–9999 numeric branch codes + text categories.

// Text categories (your Option C)
export const BRANCH_CODE_CATEGORIES = [
  { label: "Agri", value: "agri" },
  { label: "Aquaculture", value: "aquaculture" },
  { label: "B01", value: "b01" },
  { label: "Bulk", value: "bulk" },
  { label: "CAG", value: "cag" },
  { label: "Chemical", value: "chemical" },
  { label: "Clinical", value: "clinical" },
  { label: "DK01", value: "dk01" },
  { label: "Education", value: "education" },
  { label: "Energy", value: "energy" },
  { label: "Energy/Power", value: "energy_power" },
  { label: "Engg", value: "engg" },
  { label: "Equip", value: "equip" },
  { label: "Food", value: "food" },
  { label: "General", value: "general" },
  { label: "Government", value: "government" },
  { label: "Interco", value: "interco" },
  { label: "Laboratory", value: "laboratory" },
  { label: "Life", value: "life" },
  { label: "Marine", value: "marine" },
  { label: "Medical", value: "medical" },
  { label: "Metal", value: "metal" },
  { label: "NL01", value: "nl01" },
  { label: "Not", value: "not" },
  { label: "Oil", value: "oil" },
  { label: "Others", value: "others" },
  { label: "Palm", value: "palm" },
  { label: "Pharmaceutical", value: "pharmaceutical" },
  { label: "Reseller", value: "reseller" },
  { label: "Semiconductor", value: "semiconductor" },
  { label: "TR02", value: "tr02" },
  { label: "Waste", value: "waste" },
  { label: "Water", value: "water" }
];

// Async expansion of the numeric branch code range
export async function generateNumericBranchCodesAsync(
  min = 0,
  max = 9999,
  batchSize = 500
): Promise<{ label: string; value: string }[]> {
  const results: { label: string; value: string }[] = [];

  for (let i = min; i <= max; i += batchSize) {
    const end = Math.min(i + batchSize - 1, max);

    // Create this batch
    for (let n = i; n <= end; n++) {
      results.push({
        label: String(n),
        value: String(n)
      });
    }

    // Yield control to the event loop (prevents UI freeze)
    await new Promise((resolve) => setTimeout(resolve, 0));
  }

  return results;
}

// Full async branch code provider
export async function getBranchCodesAsync() {
  const numericCodes = await generateNumericBranchCodesAsync(0, 9999);
  return [...BRANCH_CODE_CATEGORIES, ...numericCodes];
}