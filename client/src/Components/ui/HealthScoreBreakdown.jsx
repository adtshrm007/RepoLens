const DIMENSIONS = [
  {
    key: "maintainability",
    label: "Maintainability",
    weight: 35,
    color: "var(--tertiary-accent)",
    description: "Code complexity, function length, nesting depth, and dead code indicators.",
    factors: (metrics) =>
      [
        metrics?.largeFilesCount > 0 && {
          label: "Large files (>300 LOC)",
          deduction: metrics.largeFilesCount * 5,
        },
        metrics?.largeFunctionsCount > 0 && {
          label: "Large functions (>50 LOC)",
          deduction: metrics.largeFunctionsCount * 2,
        },
        metrics?.deadCodeIndicators > 0 && {
          label: "Dead code indicators",
          deduction: metrics.deadCodeIndicators * 3,
        },
        metrics?.maxNestingDepth > 4 && {
          label: `Deep nesting (depth ${metrics.maxNestingDepth})`,
          deduction: (metrics.maxNestingDepth - 4) * 5,
        },
        metrics?.avgFunctionLength > 30 && {
          label: "High avg function length",
          deduction: metrics.avgFunctionLength > 50 ? 10 : 5,
        },
      ].filter(Boolean),
  },
  {
    key: "security",
    label: "Security",
    weight: 35,
    color: "var(--success)",
    description: "Security findings weighted by severity (Critical -20, High -15, Medium -5, Low -2).",
    factors: (_, findings) =>
      (findings || []).slice(0, 6).map((f) => ({
        label: `[${f.severity?.toUpperCase()}] ${f.type || "Finding"}`,
        deduction:
          { CRITICAL: 20, HIGH: 15, MEDIUM: 5, LOW: 2 }[f.severity?.toUpperCase()] || 1,
      })),
  },
  {
    key: "architecture",
    label: "Architecture",
    weight: 20,
    color: "var(--secondary-accent)",
    description: "Dependency coupling heuristics (imports per file ratio).",
    factors: (metrics) =>
      [
        metrics?.dependencyCount > 0 && {
          label: `Avg ${((metrics.dependencyCount || 0) / Math.max(metrics.fileCount || 1, 1)).toFixed(1)} deps/file`,
          deduction:
            (metrics.dependencyCount || 0) / Math.max(metrics.fileCount || 1, 1) > 10 ? 10 : 0,
        },
      ].filter(Boolean),
  },
  {
    key: "documentation",
    label: "Documentation",
    weight: 10,
    color: "var(--warning)",
    description: "Baseline documentation coverage and JSDoc heuristics.",
    factors: () => [{ label: "Baseline heuristic", deduction: 30 }],
  },
];

export default function HealthScoreBreakdown({ health, metrics, findings }) {
  if (!health) return null;

  return (
    <div className="flex flex-col gap-3">
      {/* Formula Banner */}
      <div className="px-4 py-2.5 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-2)] flex items-center gap-2 flex-wrap">
        <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-tertiary)] mr-1">
          Formula
        </span>
        {DIMENSIONS.map((d, i) => (
          <span key={d.key} className="font-mono text-xs inline-flex items-center gap-1">
            <span className="font-semibold" style={{ color: d.color }}>
              {d.label}
            </span>
            <span className="text-[var(--text-tertiary)]">×{d.weight}%</span>
            {i < DIMENSIONS.length - 1 && (
              <span className="text-[var(--text-tertiary)] mx-1">+</span>
            )}
          </span>
        ))}
      </div>

      {/* Dimension Breakdown Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {DIMENSIONS.map((dim) => {
          const score = health[dim.key] ?? 0;
          const dimFactors = dim.factors(metrics, findings);
          const contribution = Math.round((score * dim.weight) / 100);
          const scoreColor =
            score >= 80
              ? "var(--success)"
              : score >= 60
              ? "var(--warning)"
              : "var(--danger)";

          return (
            <div
              key={dim.key}
              className="p-4 rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--surface-1)] flex flex-col gap-2.5"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ background: dim.color }}
                  />
                  <span className="text-[13px] font-semibold text-[var(--text-primary)] truncate">
                    {dim.label}
                  </span>
                  <span className="text-[11px] font-mono text-[var(--text-tertiary)]">
                    {dim.weight}%
                  </span>
                </div>
                <div className="flex items-baseline gap-2.5 shrink-0">
                  <span className="text-[11px] font-mono text-[var(--text-tertiary)]">
                    +{contribution} pts
                  </span>
                  <span className="font-mono text-lg font-bold" style={{ color: scoreColor }}>
                    {score}
                  </span>
                </div>
              </div>

              <div className="h-1.5 rounded-full bg-[var(--bg-muted)] overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${score}%`, background: dim.color }}
                />
              </div>

              {dimFactors.length > 0 ? (
                <div className="flex flex-col gap-1 pt-0.5">
                  {dimFactors.map((f, i) => (
                    <div key={i} className="flex items-center justify-between text-xs">
                      <span className="text-[var(--text-secondary)] truncate">{f.label}</span>
                      <span className="font-mono font-medium text-[var(--danger)] shrink-0 ml-2">
                        −{f.deduction} pts
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-xs font-medium text-[var(--success)]">
                  No deductions recorded
                </div>
              )}

              <p className="text-[11px] text-[var(--text-tertiary)] m-0 mt-auto pt-1">
                {dim.description}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
