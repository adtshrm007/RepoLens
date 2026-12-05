export default function Logos() {
  const tickerText =
    "REPOLENS V2 · TREE-SITTER AST PARSING · INTERACTIVE DEPENDENCY GRAPHS · WEIGHTED HEALTH SCORING · OSV & STATIC SECURITY POSTURE · CODE EXPLORER · ";

  return (
    <section className="w-full py-5 border-y border-[var(--border-default)] overflow-hidden flex items-center bg-[var(--surface-1)]">
      <div className="w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
        <div className="flex whitespace-nowrap animate-[marquee_28s_linear_infinite]">
          {[0, 1].map((i) => (
            <span
              key={i}
              className="text-[11px] font-mono tracking-[0.18em] text-[var(--text-tertiary)] uppercase pr-6 shrink-0"
            >
              {tickerText}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
