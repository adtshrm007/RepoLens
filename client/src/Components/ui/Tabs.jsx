export function Tabs({
  items = [],
  activeId,
  onChange,
  variant = "underline",
  className = "",
}) {
  if (variant === "pills") {
    return (
      <div
        role="tablist"
        className={`inline-flex items-center gap-1 p-1 bg-[var(--surface-elevated)] border border-[var(--border-default)] rounded-[var(--radius-md)] ${className}`}
      >
        {items.map((tab) => {
          const isActive = tab.id === activeId;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              disabled={tab.disabled}
              onClick={() => onChange?.(tab.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.08em] font-medium rounded-[var(--radius-sm)] transition-all duration-[var(--transition-fast)] cursor-pointer whitespace-nowrap disabled:opacity-45 disabled:pointer-events-none ${
                isActive
                  ? "bg-[var(--signal)] text-[var(--signal-ink)] font-semibold shadow-[var(--shadow-xs)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {tab.icon && <span className="inline-flex items-center">{tab.icon}</span>}
              <span>{tab.label}</span>
              {tab.count != null && (
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.2 rounded-[var(--radius-xs)] ${
                    isActive
                      ? "bg-[#111310]/15 text-[#111310]"
                      : "bg-[var(--bg-muted)] text-[var(--text-secondary)]"
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      role="tablist"
      className={`flex items-center gap-1 border-b border-[var(--border-default)] overflow-x-auto custom-scrollbar ${className}`}
    >
      {items.map((tab) => {
        const isActive = tab.id === activeId;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            disabled={tab.disabled}
            onClick={() => onChange?.(tab.id)}
            className={`relative inline-flex items-center gap-1.5 px-3 py-2 font-mono text-[11px] uppercase tracking-[0.08em] font-medium whitespace-nowrap cursor-pointer transition-colors duration-[var(--transition-fast)] border-b-2 -mb-px disabled:opacity-45 disabled:pointer-events-none ${
              isActive
                ? "text-[var(--text-primary)] border-[var(--signal)]"
                : "text-[var(--text-secondary)] border-transparent hover:text-[var(--text-primary)]"
            }`}
          >
            {tab.icon && <span className="inline-flex items-center">{tab.icon}</span>}
            <span>{tab.label}</span>
            {tab.count != null && (
              <span
                className={`text-[10px] font-mono px-1.5 py-0.2 rounded-[var(--radius-xs)] ${
                  isActive
                    ? "bg-[var(--signal)] text-[var(--signal-ink)] font-semibold"
                    : "bg-[var(--surface-elevated)] text-[var(--text-secondary)]"
                }`}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export default Tabs;
