export default function BlueprintFallback({ label = "AST_TOPOLOGY // 3D", className = "" }) {
  return (
    <div
      className={`w-full h-full flex items-center justify-center relative overflow-hidden ${className}`}
      aria-label={label}
    >
      <svg viewBox="0 0 240 240" className="w-4/5 h-4/5 max-w-[260px]" fill="none">
        <circle
          cx="120"
          cy="120"
          r="84"
          stroke="var(--border-strong)"
          strokeWidth="1"
          strokeDasharray="4 4"
        />
        <polygon
          points="120,36 196,80 196,160 120,204 44,160 44,80"
          stroke="var(--tertiary-accent)"
          strokeWidth="1.2"
          strokeOpacity="0.65"
        />
        <polygon
          points="120,68 164,120 120,172 76,120"
          stroke="var(--secondary-accent)"
          strokeWidth="1.2"
          strokeOpacity="0.75"
        />
        <line x1="44" y1="80" x2="196" y2="160" stroke="var(--border-default)" strokeWidth="1" />
        <line x1="196" y1="80" x2="44" y2="160" stroke="var(--border-default)" strokeWidth="1" />
        <circle cx="120" cy="36" r="4" fill="var(--signal)" />
        <circle cx="196" cy="160" r="3.5" fill="var(--secondary-accent)" />
        <circle cx="44" cy="160" r="3.5" fill="var(--tertiary-accent)" />
        <circle cx="120" cy="120" r="5" fill="var(--text-primary)" />
      </svg>
    </div>
  );
}
