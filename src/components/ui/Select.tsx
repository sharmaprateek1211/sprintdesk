import type {
  ReactNode,
  SelectHTMLAttributes,
} from "react";

interface SelectProps
  extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  children: ReactNode;
}

export function Select({
  label,
  children,
  id,
  className = "",
  ...props
}: SelectProps) {
  const selectId =
    id ??
    (label
      ? label.toLowerCase().trim().replace(/\s+/g, "-")
      : undefined);

  return (
    <label
      htmlFor={selectId}
      className="block text-sm font-medium text-slate-700 dark:text-slate-200"
    >
      {label && (
        <span className="mb-1 block">
          {label}
        </span>
      )}

      <select
        id={selectId}
        className={`w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:border-slate-600 dark:bg-slate-900 dark:text-white ${className}`}
        {...props}
      >
        {children}
      </select>
    </label>
  );
}