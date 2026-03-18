// src/components/UTMForm/FormLabelWithHelp.tsx
export function FormLabelWithHelp({
  htmlFor,
  label,
  help,
  required = false,
}: {
  htmlFor: string;
  label: string;
  help?: string;
  required?: boolean;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="flex items-center gap-1 w-full"
    >
      {/* text wrapper */}
      <span className="flex items-center gap-1">
        {label}
        {required && (
          <span className="text-red-600 font-bold">*</span>
        )}
      </span>

      {/* icon */}
      {help && (
        <span
          className="ml-auto help cursor-pointer select-none"
          title={help}
        >
          ⓘ
        </span>
      )}
    </label>
  );
}
