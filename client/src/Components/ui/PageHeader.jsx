export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  meta,
  className = "",
}) {
  return (
    <div
      className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-[var(--border-default)] ${className}`}
    >
      <div className="min-w-0">
        {eyebrow && (
          <div className="text-[11px] font-mono font-medium uppercase tracking-wider text-[var(--text-tertiary)] mb-1">
            {eyebrow}
          </div>
        )}
        <h1 className="text-lg font-semibold text-[var(--text-primary)] tracking-tight m-0 truncate">
          {title}
        </h1>
        {description && (
          <p className="text-[13px] text-[var(--text-secondary)] mt-0.5 mb-0">
            {description}
          </p>
        )}
        {meta && <div className="mt-2 flex items-center gap-3 flex-wrap">{meta}</div>}
      </div>
      {actions && (
        <div className="flex items-center gap-2 shrink-0 flex-wrap">{actions}</div>
      )}
    </div>
  );
}

export default PageHeader;
