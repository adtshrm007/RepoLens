export function SeverityDonut({ data = {}, size = 80 }) {
  const COLORS = {
    CRITICAL: "var(--danger)",
    HIGH: "var(--severity-high)",
    MEDIUM: "var(--warning)",
    LOW: "var(--success)",
  };
  const LABELS = ["CRITICAL", "HIGH", "MEDIUM", "LOW"];
  const total = LABELS.reduce((s, k) => s + (data[k] || 0), 0);

  if (total === 0) {
    return (
      <div className="flex flex-col items-center gap-1.5">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={size / 2 - 4}
            fill="none"
            stroke="var(--border-default)"
            strokeWidth="6"
          />
          <text
            x={size / 2}
            y={size / 2 + 4}
            textAnchor="middle"
            fill="var(--text-tertiary)"
            fontSize="10"
            fontFamily="var(--font-mono)"
          >
            0
          </text>
        </svg>
        <span className="font-mono text-[10px] text-[var(--text-tertiary)] uppercase tracking-wider">
          Clean
        </span>
      </div>
    );
  }

  const r = size / 2 - 6;
  const circ = 2 * Math.PI * r;
  let offset = 0;
  const cx = size / 2;
  const cy = size / 2;

  const segments = LABELS.map((k) => {
    const count = data[k] || 0;
    const frac = count / total;
    const len = frac * circ;
    const seg = { key: k, count, frac, len, offset, color: COLORS[k] };
    offset += len;
    return seg;
  }).filter((s) => s.count > 0);

  return (
    <div className="flex flex-col items-center gap-1.5">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        style={{ transform: "rotate(-90deg)" }}
      >
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke="var(--border-subtle)"
          strokeWidth="6"
        />
        {segments.map((s) => (
          <circle
            key={s.key}
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke={s.color}
            strokeWidth="6"
            strokeDasharray={`${s.len} ${circ - s.len}`}
            strokeDashoffset={-s.offset}
            strokeLinecap="butt"
          />
        ))}
        <text
          x={cx}
          y={cy}
          textAnchor="middle"
          dominantBaseline="middle"
          fill="var(--text-primary)"
          fontSize={size > 80 ? 14 : 11}
          fontFamily="var(--font-mono)"
          fontWeight="bold"
          style={{ transform: "rotate(90deg)", transformOrigin: `${cx}px ${cy}px` }}
        >
          {total}
        </text>
      </svg>
    </div>
  );
}

export function SeverityBars({ data = {} }) {
  const COLORS = {
    CRITICAL: "var(--danger)",
    HIGH: "var(--severity-high)",
    MEDIUM: "var(--warning)",
    LOW: "var(--success)",
  };
  const LABELS = ["CRITICAL", "HIGH", "MEDIUM", "LOW"];
  const max = Math.max(...LABELS.map((k) => data[k] || 0), 1);

  return (
    <div className="flex flex-col gap-2">
      {LABELS.map((k) => {
        const count = data[k] || 0;
        const pct = (count / max) * 100;
        return (
          <div key={k} className="flex items-center gap-2.5">
            <span
              className="font-mono text-[10px] uppercase tracking-wider w-14 shrink-0"
              style={{ color: COLORS[k] }}
            >
              {k}
            </span>
            <div className="flex-1 h-1.5 bg-[var(--bg-muted)] rounded-full overflow-hidden">
              <div
                style={{
                  width: `${pct}%`,
                  height: "100%",
                  background: COLORS[k],
                  borderRadius: "9999px",
                  transition: "width 0.5s cubic-bezier(0.2, 0, 0, 1)",
                }}
              />
            </div>
            <span
              className="font-mono text-[11px] w-6 text-right font-semibold"
              style={{ color: count > 0 ? COLORS[k] : "var(--text-tertiary)" }}
            >
              {count}
            </span>
          </div>
        );
      })}
    </div>
  );
}
