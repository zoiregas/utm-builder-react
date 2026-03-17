/* src/components/BranchCodeCombobox.tsx */ 

import { useState } from "react";
import type { UseFormReturn } from "react-hook-form";
import {
  Combobox,
  ComboboxInput,
  ComboboxTrigger,
  ComboboxContent,
  ComboboxList,
  ComboboxItem,
  ComboboxEmpty,
  ComboboxValue,
} from "@/components/ui/combobox";

interface Option {
  label: string;
  value: string;
}

interface Props {
  name: string;
  options: Option[];
  methods: UseFormReturn<any>;
  placeholder?: string;
}

export function BranchCodeCombobox({
  name,
  options,
  methods,
  placeholder = "Select branch code...",
}: Props) {
  const [open, setOpen] = useState(false);

  const currentValue = methods.watch(name);

  return (
    <Combobox
      value={currentValue}
      onValueChange={(value) => {
        methods.setValue(name, value, {
          shouldDirty: true,
          shouldValidate: true,
        });
        setOpen(false);
      }}
      open={open}
      onOpenChange={setOpen}
    >
      <ComboboxTrigger className="w-full">
        <ComboboxValue placeholder={placeholder} />
      </ComboboxTrigger>

      <ComboboxContent className="w-[280px]">
        <ComboboxInput placeholder="Search branch codes..." />

        <ComboboxList>
          <ComboboxEmpty>No results found.</ComboboxEmpty>

          {options.map((opt) => (
            <ComboboxItem key={opt.value} value={opt.value}>
              {opt.label}
            </ComboboxItem>
          ))}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}