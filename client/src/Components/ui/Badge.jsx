const TONES = {
  neutral:
    "bg-[var(--surface-elevated)] text-[var(--text-secondary)] border-[var(--border-default)]",
  accent:
    "bg-[var(--accent-subtle)] text-[var(--accent)] border-[var(--accent-muted)]",
  signal:
    "bg-[var(--signal)] text-[var(--signal-ink)] border-[var(--signal)]",
  orange:
    "bg-[var(--secondary-subtle)] text-[var(--secondary-accent)] border-[var(--secondary-accent)]/30",
  violet:
    "bg-[var(--tertiary-subtle)] text-[var(--tertiary-accent)] border-[var(--tertiary-accent)]/30",
  success:
    "bg-[var(--success-bg)] text-[var(--success)] border-[var(--success-border)]",
  warning:
    "bg-[var(--warning-bg)] text-[var(--warning)] border-[var(--warning-border)]",
  danger:
    "bg-[var(--danger-bg)] text-[var(--danger)] border-[var(--danger-border)]",
  info:
    "bg-[var(--info-bg)] text-[var(--info)] border-[var(--info-border)]",
};

const SIZES = {
  sm: "px-1.5 py-0.5 text-[10px] gap-1",
  md: "px-2 py-0.5 text-[11px] gap-1.5",
};

export function Badge({
  tone = "neutral",
  size = "md",
  dot = false,
  className = "",
  children,
}) {
  return (
    <span
      className={`inline-flex items-center font-mono font-semibold uppercase tracking-wider border rounded-[var(--radius-xs)] whitespace-nowrap leading-tight ${
        TONES[tone] || TONES.neutral
      } ${SIZES[size] || SIZES.md} ${className}`}
    >
      {dot && <span className="w-1.5 h-1.5 rounded-full bg-current shrink-0" />}
      {children}
    </span>
  );
}

export default Badge;
