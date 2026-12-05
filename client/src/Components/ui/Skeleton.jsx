export function SkeletonBlock({ width = "100%", height = "16px", className = "", style = {} }) {
  return <div className={`skeleton ${className}`} style={{ width, height, ...style }} />;
}

export function SkeletonCard({ lines = 3 }) {
  return (
    <div className="p-4 border border-[var(--border-default)] rounded-[var(--radius-lg)] bg-[var(--surface-1)] flex flex-col gap-2.5">
      <SkeletonBlock width="40%" height="10px" />
      <SkeletonBlock width="60%" height="22px" />
      {lines > 2 && <SkeletonBlock width="80%" height="10px" />}
    </div>
  );
}

export function SkeletonTable({ rows = 4 }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex gap-4 pb-2 border-b border-[var(--border-default)]">
        {[40, 25, 15, 20].map((w, i) => (
          <SkeletonBlock key={i} width={`${w}%`} height="10px" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex gap-4 py-2.5 border-b border-[var(--border-subtle)] last:border-b-0">
          {[40, 25, 15, 20].map((w, j) => (
            <SkeletonBlock key={j} width={`${w}%`} height="12px" />
          ))}
        </div>
      ))}
    </div>
  );
}

const GRID_COLS_MAP = {
  1: "grid-cols-1",
  2: "grid-cols-2",
  3: "grid-cols-2 md:grid-cols-3",
  4: "grid-cols-2 md:grid-cols-4",
};

export function SkeletonStats({ count = 4 }) {
  const gridClass = GRID_COLS_MAP[count] || GRID_COLS_MAP[4];
  return (
    <div className={`grid ${gridClass} gap-3`}>
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} lines={2} />
      ))}
    </div>
  );
}

export default SkeletonBlock;
