import { forwardRef } from "react";

const VARIANT_CLASSES = {
  ghost:
    "bg-transparent text-[var(--text-secondary)] border border-transparent hover:text-[var(--text-primary)] hover:bg-[var(--surface-elevated)]",
  outline:
    "bg-[var(--surface-1)] text-[var(--text-secondary)] border border-[var(--border-default)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-elevated)]",
  subtle:
    "bg-[var(--surface-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)]",
  danger:
    "bg-transparent text-[var(--text-secondary)] border border-transparent hover:text-[var(--danger)] hover:bg-[var(--danger-bg)]",
};

const SIZE_CLASSES = {
  sm: "w-7 h-7 rounded-[var(--radius-sm)]",
  md: "w-9 h-9 rounded-[var(--radius-sm)]",
  lg: "w-10 h-10 rounded-[var(--radius-md)]",
};

export const IconButton = forwardRef(function IconButton(
  {
    variant = "ghost",
    size = "md",
    label,
    className = "",
    type = "button",
    children,
    ...props
  },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      title={label}
      className={`inline-flex items-center justify-center shrink-0 cursor-pointer transition-all duration-[var(--transition-fast)] focus-visible:outline-2 focus-visible:outline-[var(--border-focus)] focus-visible:outline-offset-2 disabled:opacity-45 disabled:pointer-events-none ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.ghost
      } ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
});

export default IconButton;
