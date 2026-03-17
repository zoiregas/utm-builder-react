// src/components/BranchCodeField.tsx

import { useFormContext } from "react-hook-form"

import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"

import {
  RadioGroup,
  RadioGroupItem
} from "@/components/ui/radio-group"

import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem
} from "@/components/ui/select"

import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormDescription,
  FormMessage
} from "@/components/ui/form"

import { BRANCH_CODE_CATEGORIES } from "@/lib/enums/branchCodesAsync"
import type { FormValues } from "@/lib/schema"

export function BranchCodeField() {
  const form = useFormContext<FormValues>()
  const branch = form.watch("utm_branch_code")

  const setNone = () => {
    form.setValue("utm_branch_code", undefined, {
      shouldDirty: true,
      shouldValidate: true
    })
  }

  const setCategoryMode = () => {
    form.setValue(
      "utm_branch_code",
      {
        mode: "category",
        category: "",
        numericCode: undefined
      },
      { shouldDirty: true, shouldValidate: true }
    )
  }

  const setNumericMode = () => {
    form.setValue(
      "utm_branch_code",
      {
        mode: "number",
        numericCode: NaN,
        category: undefined
      },
      { shouldDirty: true, shouldValidate: true }
    )
  }

  return (
    <div className="space-y-6">
      {/* MODE SELECTOR */}
      <FormField
        control={form.control}
        name="utm_branch_code"
        render={() => (
          <FormItem className="space-y-3">
            <FormLabel className="text-base font-medium">
              Branch Code Type
            </FormLabel>

            <FormDescription>
              Choose one mode. Selecting “None” removes the parameter from the URL.
            </FormDescription>

            <FormControl>
              <RadioGroup
                className="flex flex-col space-y-2"
                value={
                  branch === undefined
                    ? "none"
                    : branch.mode === "category"
                    ? "category"
                    : "number"
                }
                onValueChange={(value) => {
                  if (value === "none") return setNone()
                  if (value === "category") return setCategoryMode()
                  if (value === "number") return setNumericMode()
                }}
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="none" id="branch-none" />
                  <Label htmlFor="branch-none">None (remove)</Label>
                </div>

                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="category" id="branch-category" />
                  <Label htmlFor="branch-category">Category</Label>
                </div>

                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="number" id="branch-number" />
                  <Label htmlFor="branch-number">Numeric (1–9999)</Label>
                </div>
              </RadioGroup>
            </FormControl>
          </FormItem>
        )}
      />

      {/* CATEGORY MODE */}
      {branch?.mode === "category" && (
        <FormField
          control={form.control}
          name="utm_branch_code.category"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Category</FormLabel>
              <Select
                onValueChange={(val) => field.onChange(val)}
                defaultValue={field.value}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category…" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {BRANCH_CODE_CATEGORIES.map((c) => (
                    <SelectItem key={c.value} value={c.value}>
                      {c.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
      )}

      {/* NUMERIC MODE */}
      {branch?.mode === "number" && (
        <FormField
          control={form.control}
          name="utm_branch_code.numericCode"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Numeric Code</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  {...field}
                  onChange={(e) => {
                    const value = parseInt(e.target.value, 10)
                    field.onChange(Number.isNaN(value) ? NaN : value)
                  }}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      )}
    </div>
  )
}