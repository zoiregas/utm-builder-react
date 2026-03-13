// src/lib/enums/mcc.ts
import { z } from "zod";
import taxonomy from "../../data/taxonomy.json";

// ensure the array exists and is non-empty
const MCC_VALUES = (taxonomy as any).mcc as string[];
if (!Array.isArray(MCC_VALUES) || MCC_VALUES.length === 0) {
  throw new Error("taxonomy.json: 'mcc' array missing or empty");
}

// “as const” style to make the union literal-friendly
export const MCC = z.enum([...MCC_VALUES] as [string, ...string[]]);
export type MccCode = z.infer<typeof MCC>;
export { MCC_VALUES };