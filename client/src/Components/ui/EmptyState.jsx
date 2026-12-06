export function EmptyState({
  icon,
  title = "No data available",
  description,
  action,
  className = "",
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center py-12 px-6 border border-dashed border-[var(--border-default)] rounded-[var(--radius-lg)] bg-[var(--surface-1)] ${className}`}
    >
      {icon && (
        <div className="w-10 h-10 rounded-[var(--radius-md)] bg-[var(--surface-elevated)] border border-[var(--border-default)] flex items-center justify-center text-[var(--text-tertiary)] mb-3">
          {icon}
        </div>
      )}
      <h3 className="font-display text-sm font-bold text-[var(--text-primary)] m-0">
        {title}
      </h3>
      {description && (
        <p className="font-sans text-xs text-[var(--text-secondary)] mt-1 mb-0 max-w-sm leading-relaxed">
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export default EmptyState;
