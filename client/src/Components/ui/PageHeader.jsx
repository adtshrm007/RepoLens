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
          <div className="text-[10px] font-mono font-medium uppercase tracking-[0.2em] text-[var(--text-tertiary)] mb-1">
            {eyebrow}
          </div>
        )}
        <h1 className="text-base sm:text-lg font-mono font-bold uppercase tracking-tight text-[var(--text-primary)] m-0 break-words">
          {title}
        </h1>
        {description && (
          <p className="text-xs font-mono text-[var(--text-secondary)] mt-1 mb-0 leading-relaxed">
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
