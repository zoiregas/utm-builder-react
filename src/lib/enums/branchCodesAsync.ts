// src/lib/enums/branchCodesAsync.ts
// Pure taxonomy: label-based branch code categories.

// Text categories used for Category mode in the Branch Code union schema.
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

// ✅ NEW: extract literal values for Zod + Select UI
export const BRANCH_CATEGORY_VALUES = BRANCH_CODE_CATEGORIES.map(c => c.value);
