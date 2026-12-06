export default function SectionIndex({
  index = "01",
  eyebrow,
  title,
  description,
  rightSlot,
  invert = false,
  className = "",
}) {
  return (
    <div
      className={`flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b ${
        invert ? "border-[#34372F]/25" : "border-[var(--border-default)]"
      } ${className}`}
    >
      <div className="min-w-0">
        <div className="flex items-center gap-3 mb-3">
          <span
            className={`font-mono text-[10px] font-semibold uppercase tracking-[0.2em] px-2 py-0.5 rounded-[var(--radius-xs)] ${
              invert
                ? "bg-[#111310] text-[#D5FF45]"
                : "bg-[var(--signal)] text-[var(--signal-ink)]"
            }`}
          >
            SEC // {index}
          </span>
          {eyebrow && (
            <span
              className={`font-mono text-[10px] uppercase tracking-[0.2em] ${
                invert ? "text-[#46493F]" : "text-[var(--text-tertiary)]"
              }`}
            >
              {eyebrow}
            </span>
          )}
        </div>
        <h2
          className={`font-display text-3xl sm:text-4xl lg:text-5xl font-bold uppercase tracking-[-0.03em] leading-[1.02] m-0 ${
            invert ? "text-[#111310]" : "text-[var(--text-primary)]"
          }`}
        >
          {title}
        </h2>
      </div>

      {(description || rightSlot) && (
        <div className="lg:max-w-sm flex flex-col gap-3 shrink-0">
          {description && (
            <p
              className={`text-sm leading-relaxed m-0 ${
                invert ? "text-[#46493F]" : "text-[var(--text-secondary)]"
              }`}
            >
              {description}
            </p>
          )}
          {rightSlot}
        </div>
      )}
    </div>
  );
}
