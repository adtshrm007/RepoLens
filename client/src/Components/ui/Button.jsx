import { forwardRef } from "react";

const VARIANT_CLASSES = {
  primary:
    "bg-[var(--cta-bg)] text-[var(--cta-fg)] border border-transparent hover:bg-[var(--cta-hover)] active:bg-[var(--cta-active)] font-bold shadow-[var(--shadow-xs)]",
  secondary:
    "bg-[var(--surface-elevated)] text-[var(--text-primary)] border border-[var(--border-default)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-muted)]",
  outline:
    "bg-transparent text-[var(--text-primary)] border border-[var(--border-default)] hover:bg-[var(--surface-elevated)] hover:border-[var(--border-strong)]",
  ghost:
    "bg-transparent text-[var(--text-secondary)] border border-transparent hover:text-[var(--text-primary)] hover:bg-[var(--surface-elevated)]",
  danger:
    "bg-[var(--danger-bg)] text-[var(--danger)] border border-[var(--danger-border)] hover:bg-[var(--danger)] hover:text-white",
};

const SIZE_CLASSES = {
  sm: "h-7 px-2.5 text-[10px] tracking-[0.12em] uppercase gap-1.5 rounded-[var(--radius-sm)]",
  md: "h-9 px-3.5 text-[11px] tracking-[0.12em] uppercase gap-2 rounded-[var(--radius-sm)]",
  lg: "h-10 px-5 text-xs tracking-[0.14em] uppercase gap-2 rounded-[var(--radius-md)]",
};

export const Button = forwardRef(function Button(
  {
    variant = "secondary",
    size = "md",
    loading = false,
    disabled = false,
    leftIcon,
    rightIcon,
    className = "",
    type = "button",
    children,
    ...props
  },
  ref
) {
  const isDisabled = disabled || loading;

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      className={`inline-flex items-center justify-center font-mono font-semibold whitespace-nowrap select-none cursor-pointer transition-all duration-[var(--transition-fast)] focus-visible:outline-2 focus-visible:outline-[var(--border-focus)] focus-visible:outline-offset-2 disabled:opacity-50 disabled:pointer-events-none ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.secondary
      } ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`}
      {...props}
    >
      {loading ? (
        <span
          className="w-3.5 h-3.5 rounded-full border-2 border-current border-t-transparent animate-spin shrink-0"
          aria-hidden="true"
        />
      ) : (
        leftIcon && <span className="shrink-0 inline-flex items-center">{leftIcon}</span>
      )}
      {children && <span>{children}</span>}
      {!loading && rightIcon && (
        <span className="shrink-0 inline-flex items-center">{rightIcon}</span>
      )}
    </button>
  );
});

export default Button;
