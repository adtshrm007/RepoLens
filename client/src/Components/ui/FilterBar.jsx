export function FilterBar({ left, right, children, className = "" }) {
  return (
    <div
      data-v3-reveal
      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-2.5 bg-[var(--surface-1)] border border-[var(--border-default)] rounded-[var(--radius-md)] ${className}`}
    >
      {children ? (
        children
      ) : (
        <>
          <div className="flex items-center gap-2 flex-wrap min-w-0 flex-1">
            {left}
          </div>
          {right && (
            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              {right}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default FilterBar;
