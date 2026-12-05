import Card from "./Card.jsx";

const TONE_ACCENT = {
  default: "text-[var(--text-primary)]",
  accent: "text-[var(--accent)]",
  success: "text-[var(--success)]",
  warning: "text-[var(--warning)]",
  danger: "text-[var(--danger)]",
  info: "text-[var(--info)]",
};

export function StatCard({
  label,
  value,
  sublabel,
  icon,
  delta,
  tone = "default",
  loading = false,
  className = "",
}) {
  return (
    <Card padding="md" className={`flex flex-col justify-between gap-2 ${className}`}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-mono uppercase tracking-[0.08em] font-medium text-[var(--text-secondary)] truncate">
          {label}
        </span>
        {icon && (
          <span className="text-[var(--text-tertiary)] inline-flex items-center shrink-0">
            {icon}
          </span>
        )}
      </div>

      {loading ? (
        <div className="skeleton h-7 w-24 my-0.5" />
      ) : (
        <div className="flex items-baseline justify-between gap-2">
          <span
            className={`text-2xl font-semibold tracking-tight font-mono leading-none ${
              TONE_ACCENT[tone] || TONE_ACCENT.default
            }`}
          >
            {value}
          </span>
          {delta != null && (
            <span
              className={`text-xs font-mono font-medium ${
                delta > 0
                  ? "text-[var(--success)]"
                  : delta < 0
                  ? "text-[var(--danger)]"
                  : "text-[var(--text-tertiary)]"
              }`}
            >
              {delta > 0 ? `+${delta}` : delta}
            </span>
          )}
        </div>
      )}

      {sublabel && !loading && (
        <span className="text-[11px] font-mono text-[var(--text-tertiary)] truncate">
          {sublabel}
        </span>
      )}
    </Card>
  );
}

export default StatCard;
