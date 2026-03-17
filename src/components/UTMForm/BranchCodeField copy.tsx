// src/components/UTMForm/BranchCodeField.tsx
import { BRANCH_CODE_CATEGORIES } from "@/lib/enums/branchCodesAsync";
import { useFormContext } from "react-hook-form";
import type { FormValues, BranchCodeUnion } from "@/lib/schema";

export function BranchCodeField() {
  const methods = useFormContext<FormValues>();

  const branch = methods.watch("utm_branch_code");

  // Helpers
  const setNone = () => {
    methods.setValue("utm_branch_code", undefined, {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  const setCategoryMode = () => {
    methods.setValue(
      "utm_branch_code",
      {
        mode: "category",
        category: "",
        numericCode: undefined,
      },
      { shouldValidate: true, shouldDirty: true }
    );
  };

  const setNumberMode = () => {
    methods.setValue(
      "utm_branch_code",
      {
        mode: "number",
        numericCode: NaN, // ✅ RHF placeholder for numeric input
        category: undefined,
      },
      { shouldValidate: true, shouldDirty: true }
    );
  };

  return (
    <div className="space-y-3">

      {/* ─────────────────────────────────────────────── */}
      {/* ✅ Branch Code Mode Radio Group                */}
      {/* ─────────────────────────────────────────────── */}
      <div className="field">
        <label className="font-medium">Branch Code Type</label>

        <div className="mt-1 space-y-1">

          {/* ✅ NONE */}
          <label className="flex items-center gap-2">
            <input
              type="radio"
              value="none"
              checked={branch === undefined}
              onChange={setNone}
            />
            <span>None (remove branch code)</span>
          </label>

          {/* ✅ CATEGORY */}
          <label className="flex items-center gap-2">
            <input
              type="radio"
              value="category"
              checked={branch?.mode === "category"}
              onChange={setCategoryMode}
            />
            <span>Category</span>
          </label>

          {/* ✅ NUMBER */}
          <label className="flex items-center gap-2">
            <input
              type="radio"
              value="number"
              checked={branch?.mode === "number"}
              onChange={setNumberMode}
            />
            <span>Numeric Code (1–9999)</span>
          </label>
        </div>
      </div>

      {/* ─────────────────────────────────────────────── */}
      {/* ✅ CATEGORY SELECT                              */}
      {/* ─────────────────────────────────────────────── */}
      {branch?.mode === "category" && (
        <div className="field">
          <label className="font-medium">Category</label>

          <select
            className="form-control"
            {...methods.register("utm_branch_code.category")}
          >
            <option value="">Select category…</option>

            {BRANCH_CODE_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>

          {methods.formState.errors.utm_branch_code?.category && (
            <p className="error">
              {methods.formState.errors.utm_branch_code.category.message}
            </p>
          )}
        </div>
      )}

      {/* ─────────────────────────────────────────────── */}
      {/* ✅ NUMERIC INPUT                                */}
      {/* ─────────────────────────────────────────────── */}
      {branch?.mode === "number" && (
        <div className="field">
          <label className="font-medium">Numeric Code</label>

          <input
            type="number"
            className="form-control"
            {...methods.register("utm_branch_code.numericCode", {
              valueAsNumber: true,
            })}
          />

          {methods.formState.errors.utm_branch_code?.numericCode && (
            <p className="error">
              {methods.formState.errors.utm_branch_code.numericCode.message}
            </p>
          )}
        </div>
      )}
    </div>
  );
}