import { useEffect } from "react";
import IconButton from "./IconButton.jsx";

const SIZE_MAP = {
  sm: "max-w-md",
  md: "max-w-lg",
  lg: "max-w-2xl",
  xl: "max-w-4xl",
};

export function Dialog({
  isOpen,
  onClose,
  title,
  description,
  size = "md",
  footer,
  children,
  className = "",
}) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center p-4"
    >
      <div
        className="absolute inset-0 bg-[var(--backdrop)] backdrop-blur-[2px]"
        onClick={onClose}
      />

      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full ${
          SIZE_MAP[size] || SIZE_MAP.md
        } bg-[var(--surface-1)] border border-[var(--border-default)] rounded-[var(--radius-lg)] overflow-hidden modal-enter ${className}`}
        style={{ boxShadow: "var(--shadow-overlay)" }}
      >
        {(title || description) && (
          <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-[var(--border-subtle)]">
            <div className="min-w-0">
              {title && (
                <h2 className="font-display text-base font-bold text-[var(--text-primary)] m-0">
                  {title}
                </h2>
              )}
              {description && (
                <p className="font-sans text-xs text-[var(--text-secondary)] mt-1 mb-0">
                  {description}
                </p>
              )}
            </div>
            <IconButton
              size="sm"
              label="Close dialog"
              onClick={onClose}
              className="-mr-1 -mt-0.5"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </IconButton>
          </div>
        )}

        <div className="p-5">{children}</div>

        {footer && (
          <div className="px-5 py-3.5 bg-[var(--surface-2)] border-t border-[var(--border-subtle)] flex items-center justify-end gap-2.5">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export default Dialog;
