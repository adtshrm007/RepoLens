export default function TechGrid({
  variant = "dot", // "dot" | "grid" | "hybrid"
  crosshairs = false,
  className = "",
}) {
  const bgClass =
    variant === "grid"
      ? "bg-tech-grid"
      : variant === "hybrid"
      ? "bg-tech-grid"
      : "bg-dot-matrix";

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none ${bgClass} ${className}`}
    >
      {variant === "hybrid" && (
        <div className="absolute inset-0 bg-dot-matrix opacity-70" />
      )}
      {crosshairs && (
        <>
          <span className="absolute top-4 left-4 font-mono text-[10px] text-[var(--text-tertiary)] opacity-60">
            +
          </span>
          <span className="absolute top-4 right-4 font-mono text-[10px] text-[var(--text-tertiary)] opacity-60">
            +
          </span>
          <span className="absolute bottom-4 left-4 font-mono text-[10px] text-[var(--text-tertiary)] opacity-60">
            +
          </span>
          <span className="absolute bottom-4 right-4 font-mono text-[10px] text-[var(--text-tertiary)] opacity-60">
            +
          </span>
        </>
      )}
    </div>
  );
}
