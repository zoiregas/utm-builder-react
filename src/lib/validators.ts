// src/lib/validators.ts
import { z } from "zod";

// Matches: lowercase letters, digits, underscore, hyphen. Length 1..64
export const safeToken = z
  .string()
  .min(1, "Required")
  .max(64, "Must be 64 characters or fewer")
  .regex(/^[a-z0-9_-]+$/, "Use lowercase letters, numbers, hyphen or underscore");

// More permissive token (allows a-zA-Z)
export const safeTokenLoose = z
  .string()
  .min(1, "Required")
  .regex(/^[A-Za-z0-9_+-]+$/, "Use letters, numbers, hyphen, plus sign or underscore");

// Digits-only string (IDs, branch codes)
export const digitsOnly = z
  .string()
  .regex(/^\d+$/, "Digits only");

// URL string with clearer message
 export const urlString = z
  .string()
  .transform((s) => s.trim())
  // ✅ HTTPS validation stays the same
  .refine((val) => {
    try {
      const u = new URL(val);
      return u.protocol === "https:";
    } catch {
      return false;
    }
  }, {
    message:
      "Enter a valid URL using https (e.g., https://example.com/page)",
  })
  // ✅ Improved forbidden Hach-domain sanitization
  .transform((val, ctx) => {
    // Match ANY https://www.xx.hach.com, no matter the path/query
    const pattern = /^https:\/\/www\.([a-z]{2,})\.hach\.com(\/.*)?$/i;
    const match = val.match(pattern);

    if (match) {
      const region = match[1].toLowerCase();
      const tail = match[2] ?? ""; // preserve the /path or ?query

      const corrected = `https://${region}.hach.com${tail}`;

      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `This pattern is invalid for subdomains. Please correct: ${corrected}`,
      });

      return corrected;
    }

    return val;
  });

