export default function Workflow() {
  const steps = [
    {
      number: "01",
      title: "CONNECT",
      description: "Link GitHub repositories securely or upload individual source files.",
    },
    {
      number: "02",
      title: "PARSE",
      description: "Tree-sitter AST extraction maps modules, functions, imports, and complexity.",
    },
    {
      number: "03",
      title: "AUDIT",
      description: "Detect static patterns, dependency vulnerabilities, and weighted health posture.",
    },
    {
      number: "04",
      title: "EXPLORE",
      description: "Navigate interactive dependency graphs, line-level findings, and AI insights.",
    },
  ];

  return (
    <section id="workflow" className="w-full max-w-[1200px] mx-auto py-12 sm:py-16 px-4 sm:px-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 mb-8 border-b border-[var(--border-default)]">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-[var(--accent)] mb-2">
            Pipeline
          </div>
          <h2 className="text-2xl sm:text-3xl font-mono font-bold tracking-tight text-[var(--text-primary)] uppercase m-0">
            Unified Intelligence Workflow
          </h2>
        </div>
        <p className="text-xs font-mono text-[var(--text-secondary)] max-w-md m-0 leading-relaxed">
          From repository connection to actionable architecture and security insights in under two minutes.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {steps.map((step) => (
          <div
            key={step.number}
            className="p-5 border border-[var(--border-default)] rounded-[var(--radius-lg)] bg-[var(--surface-1)] hover:border-[var(--border-strong)] transition-colors flex flex-col justify-between gap-4"
          >
            <div className="flex items-center justify-between">
              <span className="w-9 h-9 rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--surface-2)] flex items-center justify-center font-mono text-xs font-bold text-[var(--accent)]">
                {step.number}
              </span>
              <span className="h-px flex-1 ml-3 bg-[var(--border-subtle)]" />
            </div>
            <div>
              <h3 className="font-mono text-xs font-bold text-[var(--text-primary)] mb-1.5 tracking-[0.12em] uppercase">
                {step.title}
              </h3>
              <p className="font-mono text-xs text-[var(--text-secondary)] leading-relaxed m-0">
                {step.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
