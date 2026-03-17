// src/lib/schema.ts
import { z } from 'zod';
import { urlString, safeTokenLoose } from "./validators";
import { MCC } from "./enums/mcc";

export const baseSchema = z.object({
  baseUrl: urlString,
  // Strict: governance keys must be machine-safe tokens
  utm_source: safeTokenLoose,
  utm_medium: safeTokenLoose,
  utm_campaign: safeTokenLoose,
utm_effort_type: safeTokenLoose.min(1, "Select effort type"),

  // Selects that return token values
  utm_region: z.string().min(1, "Select a region"),
  utm_language: z.string().min(1, "Select a language"),
  utm_sub_region: z.string().optional().or(z.literal("")),
  utm_country: z.string().optional().or(z.literal("")),

  // Date-derived fields (strings but normalized elsewhere)
  utm_launch_month: z.string().min(1, "Select launch month"),
  utm_launch_year: z.string().min(4, "Select launch year"),

  // Looser fields (free text ok)
  utm_term: z.string().optional(),
  utm_content: z.string().optional(),
  utm_promotional_code: z.string().optional().or(z.literal("")),
  utm_major: z.string().optional().or(z.literal("")),
  utm_product_line: z.string().optional().or(z.literal("")),
  utm_mcc: MCC.optional().or(z.literal("")),

  
utm_branch_code: z
  .union([
    z.literal(""),       // select empty option allowed
    z.string().regex(/^[A-Za-z0-9_]+$/)
  ])
  .optional(),



});

// 4) Conditional rule without ZodIssueCode enum
//    - Use superRefine to require utm_content when medium=email
//    - Use 'custom' as the code (string literal) to avoid deprecated enum access.
export const schema = baseSchema.superRefine((val, ctx) => {
  if (val.utm_medium?.toLowerCase() === 'email') {
    const content = val.utm_content ?? '';
    if (!/^[a-z0-9_-]+$/i.test(content)) {
      ctx.addIssue({
        code: 'custom',               // avoid z.ZodIssueCode.custom
        path: ['utm_content'],
        message: 'Required for Email; use letters, numbers, hyphen, or underscore',
      });
    }
  }
});

export type FormValues = z.infer<typeof schema>;