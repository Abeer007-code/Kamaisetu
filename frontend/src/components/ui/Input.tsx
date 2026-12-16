import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string | null;
  icon?: ReactNode;
}

export function Input({ label, error, icon, className = "", ...rest }: InputProps) {
  return (
    <div className="w-full">
      <label className="mb-1 block text-sm font-semibold text-[#14213D] dark:text-slate-200">
        {label}
      </label>
      <div className="relative">
        {icon && (
          <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
            {icon}
          </div>
        )}
        <input
          className={`min-h-[44px] w-full rounded-xl border bg-white py-2.5 text-sm text-[#14213D] transition focus:border-[#14213D] focus:outline-none focus:ring-2 focus:ring-[#20C997]/30 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:border-[#20C997] ${
            icon ? "pl-10 pr-3" : "px-3"
          } ${error ? "border-[#E63946]" : "border-slate-300"} ${className}`}
          {...rest}
        />
      </div>
      {error && <p className="mt-1 text-xs font-medium text-[#E63946]">{error}</p>}
    </div>
  );
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  children: ReactNode;
}

export function Select({ label, children, className = "", ...rest }: SelectProps) {
  return (
    <div className="w-full">
      <label className="mb-1 block text-sm font-semibold text-[#14213D] dark:text-slate-200">
        {label}
      </label>
      <select
        className={`min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-[#14213D] focus:border-[#14213D] focus:outline-none focus:ring-2 focus:ring-[#20C997]/30 dark:border-slate-700 dark:bg-slate-900 dark:text-white ${className}`}
        {...rest}
      >
        {children}
      </select>
    </div>
  );
}
