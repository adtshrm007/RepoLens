export default function Features() {
  const features = [
    {
      title: "Interactive Dependency Graphs",
      description:
        "Map module and package imports with ELK hierarchical, force-directed, radial, and folder layouts plus SVG/PNG export.",
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 21L3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5" />
        </svg>
      ),
    },
    {
      title: "Weighted Health Scoring",
      description:
        "Transparent 0–100 composites across Maintainability (35%), Security (35%), Architecture (20%), and Documentation (10%).",
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
        </svg>
      ),
    },
    {
      title: "Security Posture & OSV Audit",
      description:
        "Deterministic static findings separated from AI remediation notes, grouped by severity with direct line deep-links.",
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
        </svg>
      ),
    },
    {
      title: "Historical Scan Comparison",
      description:
        "Side-by-side diffs between scans to track health deltas, resolved vulnerabilities, complexity shifts, and new risks.",
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 7.5L7.5 3m0 0L12 7.5M7.5 3v13.5m13.5 0L16.5 21m0 0L12 16.5m4.5 4.5V7.5" />
        </svg>
      ),
    },
    {
      title: "IDE Code Explorer",
      description:
        "Three-pane file browser, syntax-highlighted viewer, inline line markers, and function-level explanations.",
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 6.75L22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3l-4.5 16.5" />
        </svg>
      ),
    },
    {
      title: "Universal Command Palette",
      description:
        "Press ⌘K anywhere inside the workspace to jump across repositories, scans, files, and security findings.",
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
        </svg>
      ),
    },
  ];

  return (
    <section id="features" className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 py-12 sm:py-16 border-t border-[var(--border-subtle)]">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 mb-8 border-b border-[var(--border-default)]">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-[var(--accent)] mb-2">
            Capabilities
          </div>
          <h2 className="text-2xl sm:text-3xl font-mono font-bold tracking-tight text-[var(--text-primary)] uppercase m-0">
            Know Your Code Inside Out.
          </h2>
        </div>
        <p className="text-xs font-mono text-[var(--text-secondary)] max-w-md m-0 leading-relaxed">
          Everything you need to audit, improve, and document production repositories.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-[var(--border-default)] border border-[var(--border-default)] rounded-[var(--radius-lg)] overflow-hidden">
        {features.map((feature, index) => (
          <div
            key={index}
            className="p-6 sm:p-7 bg-[var(--surface-1)] hover:bg-[var(--surface-2)] transition-colors duration-200 group"
          >
            <div className="w-9 h-9 rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--surface-2)] mb-5 flex items-center justify-center text-[var(--accent)] group-hover:border-[var(--accent-muted)] transition-colors">
              {feature.icon}
            </div>
            <h3 className="font-mono text-xs font-bold text-[var(--text-primary)] mb-2 tracking-[0.08em] uppercase">
              {feature.title}
            </h3>
            <p className="font-mono text-xs text-[var(--text-secondary)] leading-relaxed m-0">
              {feature.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
