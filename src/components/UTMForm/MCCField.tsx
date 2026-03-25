/* src/components/UTMForm/MCCfield.tsx */
import { useState } from "react";
import { useFormContext } from "react-hook-form";
import { MCC_VALUES } from "@/lib/enums/mcc";


export function MCCField() {
    const { setValue, watch } = useFormContext();

    const allMcc = MCC_VALUES;
    
    const VISIBLE_LIMIT = 12;
    const visibleMcc = allMcc.slice(0, VISIBLE_LIMIT);
    const hiddenMcc = allMcc.slice(VISIBLE_LIMIT);

    const selected = watch("utm_mcc") || [];
    const [expanded, setExpanded] = useState(false);

    const handleClearAll = () => {
        setValue("utm_mcc", []), { shouldValidate: true };


    };
    const handleCheck = (mcc: string, checked: boolean) => {
  const current = (watch("utm_mcc") || []) as string[];

  // ✅ Exclusive item: "not-set"
  if (mcc === "not-set") {
    setValue("utm_mcc", checked ? ["not-set"] : [], { shouldValidate: true });
    return;
  }

  // ✅ Exclusive item: "All Values"
  if (mcc === "All-Values") {
    setValue(
      "utm_mcc",
      checked ? ["All-Values"] : [],
      { shouldValidate: true }
    );
    return;
  }

  // ✅ For ANY normal MCC selection:
  // - Remove both exclusives
  const filtered = current.filter(
    (v: string) => v !== "not-set" && v !== "All-Values"
  );

  if (checked) {
    // ✅ Selecting a normal MCC removes "All Values" automatically
    setValue("utm_mcc", [...filtered, mcc], { shouldValidate: true });
  } else {
    setValue(
      "utm_mcc",
      filtered.filter((v: string) => v !== mcc),
      { shouldValidate: true }
    );
  }
};


    return (
        <div className="space-y-4">
            <div>
                <label className="font-medium text-base">Select MCC</label>
                <p className="text-sm text-gray-500">For EU, select "not-set".</p>
            </div>

            {selected.length > 0 && (
                <button
                    type="button"
                    onClick={handleClearAll}
                    className="text-sm text-blue-600 hover:underline"
                >
                    Clear all
                </button>
            )}

            <div className="grid grid-cols-3 gap-3">
                {visibleMcc.map((mcc) => (
                    <label key={`mcc-${mcc}`} className="flex items-center space-x-2">
                        <input
                            type="checkbox"
                            value={mcc}

                            checked={selected.includes(mcc)}
                            onChange={(e) => handleCheck(mcc, e.target.checked)}

                            className="h-4 w-4"
                        />
                        <span>{mcc}</span>
                    </label>
                ))}
            </div>

            {expanded && hiddenMcc.length > 0 && (
                <div className="grid grid-cols-3 gap-3 pt-2">
                    {hiddenMcc.map((mcc) => (
                        <label key={mcc} className="flex items-center space-x-2">
                            <input
                                type="checkbox"
                                value={mcc}

                                checked={selected.includes(mcc)}
                                onChange={(e) => handleCheck(mcc, e.target.checked)}

                                className="h-4 w-4"
                            />
                            <span>{mcc}</span>
                        </label>
                    ))}
                </div>
            )}

            {hiddenMcc.length > 0 && (
                <button
                    type="button"
                    onClick={() => setExpanded((p) => !p)}
                    className="text-sm text-blue-600 hover:underline"
                >
                    {expanded ? "Show less" : "Show more"}
                </button>
            )}
        </div>
    );
}