// src/lib/schema.ts -- this is the VALIDATION LAYER for ZOD
import { z } from 'zod';
import { urlString, safeTokenLoose } from "./validators";
import { MCC } from "./enums/mcc";
import { BRANCH_CATEGORY_VALUES } from "@/lib/enums/branchCodesAsync";



// 1) CATEGORY_VALUES
// 2) BranchCodeCategorySchema
// 3) BranchCodeNumericSchema
// 4) BranchCodeUnionSchema
// 5) baseSchema
// 6) schema (superRefine)

// ---------------------------------------------
// Extract the allowed category values
// ---------------------------------------------
const CATEGORY_VALUES = BRANCH_CATEGORY_VALUES;

// ---------------------------------------------
// MODE A: Category mode
// ---------------------------------------------
const BranchCodeCategorySchema = z.object({
  mode: z.literal("category"),
  category: z.enum([...CATEGORY_VALUES] as [string, ...string[]]),
  numericCode: z.undefined(),
});

// ---------------------------------------------
// MODE B: Numeric mode
// ---------------------------------------------
const BranchCodeNumericSchema = z.object({
  mode: z.literal("number"),

  numericCode: z
    .number()
    .int()
    .min(1, "Number must be at least 1")
    .max(9999, "Number cannot exceed 9999"),
  category: z.undefined().optional(),
});

// ---------------------------------------------
// FINAL UNION
// ---------------------------------------------
export const BranchCodeUnionSchema = z.union([
  BranchCodeCategorySchema,
  BranchCodeNumericSchema,
]);


// -------------------------
// NOW baseSchema
// -------------------------
export const baseSchema = z.object({
  baseUrl: urlString,
  utm_source: safeTokenLoose.max(32, "Must be 32 characters or fewer"),
  utm_medium: z.string().regex(
    /^[A-Za-z0-9\-_+ ]+$/,
    "Use letters, numbers, hyphen, plus, underscore, or space"
  ),
  utm_intent: z.string().optional(), // appears only when medium chosen
  utm_campaign: safeTokenLoose.max(64, "Must be 64 characters or fewer"),
  utm_effort_type: safeTokenLoose.min(1, "Select effort type"),

  // ✅ SELECTS
  utm_region: z.string().min(1, "Select a region"),
  utm_language: z.string().min(1, "Select a language"),
  utm_sub_region: z.string().regex(/^[A-Za-z0-9_+\-]*$/, "Invalid characters").optional().or(z.literal("")),
  utm_country: z.string().optional().or(z.literal("")),

  // ✅ DATES
  utm_launch_month: z.string().min(1, "Select launch month"),
  utm_launch_year: z.string().min(4, "Select launch year"),

  // ✅ FREE FIELDS (minimal change, safe for existing tests)

  utm_term: z
    .string()
    .max(64, "Must be 64 characters or fewer")
    .regex(/^[A-Za-z0-9_+-]*$/, "Only letters, numbers, hyphens, plus signs or underscores allowed")
    .optional()
    .or(z.literal("")),

  utm_content: z
    .string()
    .max(64, "Must be 64 characters or fewer")
    .regex(/^[A-Za-z0-9_+-]*$/, "Only letters, numbers, hyphens, plus signs or underscores allowed")
    .optional()
    .or(z.literal("")),

  utm_promotional_code: z
    .string()
    .max(32, "Must be 32 characters or fewer")
    .regex(/^[A-Za-z0-9_+-]*$/, "Only letters, numbers, hyphens, plus signs or underscores allowed")
    .optional()
    .or(z.literal("")),

  utm_major: z
    .string()
    .max(32, "Must be 32 characters or fewer")
    .regex(/^[A-Za-z0-9_+-]*$/, "Only letters, numbers, hyphens, plus signs or underscores allowed")
    .optional()
    .or(z.literal("")),

  utm_product_line: z
    .string()
    .max(32, "Must be 32 characters or fewer")
    .regex(/^[A-Za-z0-9_+-]*$/, "Only letters, numbers, hyphens, Plus signs or underscores allowed")
    .optional()
    .or(z.literal("")),

  utm_mcc: MCC.optional().or(z.literal("")),

  // ✅ ✅ ✅ FINAL CORRECT VERSION
  utm_branch_code: BranchCodeUnionSchema.optional(),
});

// -------------------------
// super refine
// -------------------------
export const schema = baseSchema.superRefine((val, ctx) => {
  if (val.utm_medium?.toLowerCase() === 'email') {
    const content = val.utm_content ?? '';
    if (!/^[a-z0-9_-]+$/i.test(content)) {
      ctx.addIssue({
        code: 'custom',
        path: ['utm_content'],
        message:
          'Required for Email; use letters, numbers, hyphen, or underscore',
      });
    }
  }
});

export type BranchCodeUnion = z.infer<typeof BranchCodeUnionSchema>;
export type FormValues = z.infer<typeof schema>;
