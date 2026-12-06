import { forwardRef, useId } from "react";

const SIZE_CLASSES = {
  sm: "h-7 pl-2.5 pr-7 text-xs rounded-[var(--radius-sm)]",
  md: "h-9 pl-3 pr-8 text-[13px] rounded-[var(--radius-sm)]",
  lg: "h-10 pl-3.5 pr-9 text-sm rounded-[var(--radius-md)]",
};

export const Select = forwardRef(function Select(
  {
    label,
    hint,
    error,
    options = [],
    size = "md",
    className = "",
    wrapperClassName = "",
    id,
    children,
    ...props
  },
  ref
) {
  const generatedId = useId();
  const selectId = id || generatedId;

  return (
    <div className={`flex flex-col gap-1.5 ${wrapperClassName}`}>
      {label && (
        <label
          htmlFor={selectId}
          className="text-[11px] font-mono uppercase tracking-[0.08em] font-medium text-[var(--text-secondary)] select-none"
        >
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        <select
          ref={ref}
          id={selectId}
          className={`w-full font-sans appearance-none bg-[var(--surface-1)] text-[var(--text-primary)] border transition-colors duration-[var(--transition-fast)] outline-none cursor-pointer focus:border-[var(--border-focus)] disabled:opacity-50 disabled:cursor-not-allowed ${
            error
              ? "border-[var(--danger)] focus:border-[var(--danger)]"
              : "border-[var(--border-default)] hover:border-[var(--border-strong)]"
          } ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`}
          {...props}
        >
          {children
            ? children
            : options.map((opt) => (
                <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                  {opt.label}
                </option>
              ))}
        </select>
        <svg
          className="w-3.5 h-3.5 text-[var(--text-tertiary)] pointer-events-none absolute right-2.5"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
        </svg>
      </div>
      {error ? (
        <p className="text-xs text-[var(--danger)] m-0">{error}</p>
      ) : hint ? (
        <p className="text-xs text-[var(--text-tertiary)] m-0">{hint}</p>
      ) : null}
    </div>
  );
});

export default Select;
