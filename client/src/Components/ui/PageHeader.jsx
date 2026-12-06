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
      data-v3-reveal
      className={`flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-4 border-b border-[var(--border-default)] ${className}`}
    >
      <div className="min-w-0">
        {eyebrow && (
          <div className="inline-flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--text-tertiary)] mb-1.5">
            <span className="w-1.5 h-1.5 rounded-[1px] bg-[var(--signal)] shrink-0" />
            <span>{eyebrow}</span>
          </div>
        )}
        <h1 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.025em] text-[var(--text-primary)] m-0 break-words leading-tight">
          {title}
        </h1>
        {description && (
          <p className="font-sans text-xs sm:text-[13px] text-[var(--text-secondary)] mt-1 mb-0 leading-relaxed max-w-2xl">
            {description}
          </p>
        )}
        {meta && <div className="mt-2.5 flex items-center gap-2.5 flex-wrap">{meta}</div>}
      </div>
      {actions && (
        <div className="flex items-center gap-2 shrink-0 flex-wrap">{actions}</div>
      )}
    </div>
  );
}

export default PageHeader;
