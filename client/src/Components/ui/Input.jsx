import { forwardRef, useId } from "react";

const SIZE_CLASSES = {
  sm: "h-7 px-2.5 text-xs rounded-[var(--radius-sm)]",
  md: "h-9 px-3 text-[13px] rounded-[var(--radius-sm)]",
  lg: "h-10 px-3.5 text-sm rounded-[var(--radius-md)]",
};

export const Input = forwardRef(function Input(
  {
    label,
    hint,
    error,
    leftIcon,
    rightElement,
    size = "md",
    className = "",
    wrapperClassName = "",
    id,
    ...props
  },
  ref
) {
  const generatedId = useId();
  const inputId = id || generatedId;

  return (
    <div className={`flex flex-col gap-1.5 ${wrapperClassName}`}>
      {label && (
        <label
          htmlFor={inputId}
          className="text-[11px] font-mono uppercase tracking-[0.08em] font-medium text-[var(--text-secondary)] select-none"
        >
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {leftIcon && (
          <span className="absolute left-3 text-[var(--text-tertiary)] pointer-events-none inline-flex items-center">
            {leftIcon}
          </span>
        )}
        <input
          ref={ref}
          id={inputId}
          className={`w-full font-sans bg-[var(--surface-1)] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] border transition-colors duration-[var(--transition-fast)] outline-none focus:border-[var(--border-focus)] disabled:opacity-50 disabled:cursor-not-allowed ${
            error
              ? "border-[var(--danger)] focus:border-[var(--danger)]"
              : "border-[var(--border-default)] hover:border-[var(--border-strong)]"
          } ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${leftIcon ? "pl-9" : ""} ${
            rightElement ? "pr-9" : ""
          } ${className}`}
          {...props}
        />
        {rightElement && (
          <span className="absolute right-2.5 inline-flex items-center">
            {rightElement}
          </span>
        )}
      </div>
      {error ? (
        <p className="text-xs text-[var(--danger)] m-0">{error}</p>
      ) : hint ? (
        <p className="text-xs text-[var(--text-tertiary)] m-0">{hint}</p>
      ) : null}
    </div>
  );
});

export default Input;
