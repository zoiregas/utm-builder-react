// src/test-utils/zod.ts
import type { z } from "zod";

/**
 * Assert a safeParse result must succeed.
 * Returns the typed output data.
 */
export function expectSuccess<T>(
  result: { success: true; data: T } | { success: false; error: z.ZodError }
): T {
  if (!result.success) {
    const issues = result.error.issues.map(i => i.message).join(", ");
    throw new Error(
      `Expected Zod validation to succeed, but failed with: ${issues}`
    );
  }
  return result.data;
}

/**
 * Assert a safeParse result must fail.
 * Returns the narrowed ZodError.
 */
export function expectFailure<T>(
  result: { success: true; data: T } | { success: false; error: z.ZodError }
): z.ZodError {
  if (result.success) {
    throw new Error("Expected Zod validation to fail, but it succeeded.");
  }
  return result.error;
}

/**
 * Extract the message from the first validation issue.
 */
export function firstErrorMessage(error: z.ZodError): string {
  return error.issues[0]?.message ?? "";
}

/**
 * Expect a safeParse result to fail with a matching message.
 */
export function expectErrorMessage(
  result: ReturnType<z.Schema["safeParse"]>,
  pattern: RegExp | string
) {
  const error = expectFailure(result);
  const msg = firstErrorMessage(error);

  if (pattern instanceof RegExp) {
    if (!pattern.test(msg)) {
      throw new Error(
        `Expected error message to match ${pattern}, but got "${msg}"`
      );
    }
  } else {
    if (msg !== pattern) {
      throw new Error(
        `Expected error message "${pattern}", but got "${msg}"`
      );
    }
  }
}