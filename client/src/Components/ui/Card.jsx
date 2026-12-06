export function Card({
  children,
  padding = "md",
  elevated = false,
  interactive = false,
  className = "",
  ...props
}) {
  const padMap = {
    none: "",
    sm: "p-3",
    md: "p-4",
    lg: "p-5",
  };

  return (
    <div
      data-v3-reveal
      className={`border border-[var(--border-default)] rounded-[var(--radius-lg)] transition-colors duration-[var(--transition-fast)] ${
        elevated ? "bg-[var(--surface-elevated)]" : "bg-[var(--surface-1)]"
      } ${
        interactive
          ? "hover:border-[var(--border-strong)] hover:bg-[var(--surface-2)] cursor-pointer"
          : ""
      } ${padMap[padding] ?? padMap.md} ${className}`}
      style={{ boxShadow: "var(--shadow-xs)" }}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ title, description, action, className = "" }) {
  return (
    <div className={`flex flex-wrap items-start justify-between gap-2 sm:gap-4 mb-3 ${className}`}>
      <div className="min-w-0">
        {title && (
          <h3 className="text-[11px] font-mono uppercase tracking-[0.12em] font-semibold text-[var(--text-primary)] m-0 leading-snug">
            {title}
          </h3>
        )}
        {description && (
          <p className="font-sans text-xs text-[var(--text-secondary)] mt-1 mb-0">
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export default Card;
