import { useState, useRef, useEffect } from "react";

export function Dropdown({
  trigger,
  items = [],
  align = "right",
  width = "w-52",
  children,
  className = "",
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  const alignClass = align === "left" ? "left-0" : "right-0";

  return (
    <div ref={rootRef} className={`relative inline-block ${className}`}>
      <div onClick={() => setOpen((o) => !o)} className="inline-flex">
        {typeof trigger === "function" ? trigger({ open }) : trigger}
      </div>

      {open && (
        <div
          role="menu"
          className={`absolute top-[calc(100%+6px)] ${alignClass} ${width} max-w-[calc(100vw-1.5rem)] bg-[var(--surface-1)] border border-[var(--border-default)] rounded-[var(--radius-md)] py-1 modal-enter z-[var(--z-dropdown)]`}
          style={{ boxShadow: "var(--shadow-lg)" }}
        >
          {children
            ? typeof children === "function"
              ? children({ close: () => setOpen(false) })
              : children
            : items.map((item, idx) => {
                if (item.divider) {
                  return (
                    <div
                      key={`div-${idx}`}
                      className="my-1 border-t border-[var(--border-subtle)]"
                    />
                  );
                }
                if (item.header) {
                  return (
                    <div
                      key={`hdr-${idx}`}
                      className="px-3 py-1.5 text-[10px] font-mono uppercase tracking-[0.1em] font-medium text-[var(--text-tertiary)] truncate"
                    >
                      {item.header}
                    </div>
                  );
                }
                return (
                  <button
                    key={item.id || item.label || idx}
                    type="button"
                    role="menuitem"
                    disabled={item.disabled}
                    onClick={() => {
                      setOpen(false);
                      item.onClick?.();
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-1.5 text-left text-[13px] transition-colors duration-[var(--transition-fast)] cursor-pointer disabled:opacity-45 disabled:pointer-events-none ${
                      item.danger
                        ? "text-[var(--danger)] hover:bg-[var(--danger-bg)]"
                        : item.active
                        ? "text-[var(--accent)] bg-[var(--accent-subtle)] font-medium"
                        : "text-[var(--text-primary)] hover:bg-[var(--surface-elevated)]"
                    }`}
                  >
                    {item.icon && (
                      <span className="shrink-0 inline-flex items-center text-current opacity-80">
                        {item.icon}
                      </span>
                    )}
                    <span className="flex-1 truncate">{item.label}</span>
                    {item.shortcut && (
                      <kbd className="font-mono text-[10px] text-[var(--text-tertiary)]">
                        {item.shortcut}
                      </kbd>
                    )}
                  </button>
                );
              })}
        </div>
      )}
    </div>
  );
}

export default Dropdown;
