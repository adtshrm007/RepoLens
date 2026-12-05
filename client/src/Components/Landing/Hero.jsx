import { Link } from 'react-router-dom';

export default function Hero() {
  return (
    <section className="relative w-full max-w-[1200px] mx-auto pt-10 sm:pt-14 md:pt-16 pb-10 sm:pb-12 px-4 sm:px-6 flex flex-col items-center justify-center text-center">
      {/* Status Pills Row */}
      <div className="flex flex-wrap items-center justify-center gap-2 mb-6 sm:mb-7 animate-fade-up">
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--surface-1)] text-[10px] font-mono text-[var(--text-secondary)] tracking-[0.14em] uppercase">
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--success)] animate-pulse" />
          AST_PARSER_ACTIVE
        </span>
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-[var(--radius-sm)] border border-[var(--accent-muted)] bg-[var(--accent-subtle)] text-[10px] font-mono text-[var(--accent)] tracking-[0.14em] uppercase">
          V2 · CODE INTELLIGENCE
        </span>
      </div>

      {/* Headline */}
      <h1 className="max-w-4xl text-3xl sm:text-5xl md:text-6xl lg:text-[4.25rem] font-mono font-bold tracking-tight text-[var(--text-primary)] mb-5 sm:mb-6 leading-[1.08] uppercase animate-fade-up">
        SEE THROUGH YOUR{' '}
        <span className="text-[var(--accent)]">SOURCE CODE</span>
      </h1>

      {/* Description */}
      <p className="max-w-2xl text-xs sm:text-sm font-mono text-[var(--text-secondary)] mb-8 sm:mb-10 tracking-wide leading-relaxed animate-fade-up">
        Connect GitHub to map interactive dependency graphs, track weighted health metrics over time, audit security vulnerabilities, and inspect every file with AI context.
      </p>

      {/* Buttons */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto max-w-xs sm:max-w-none animate-fade-up">
        <Link
          to="/auth"
          className="inline-flex items-center justify-center gap-2 px-6 py-3 font-mono font-bold text-[11px] uppercase tracking-[0.16em] rounded-[var(--radius-sm)] bg-[var(--cta-bg)] text-[var(--cta-fg)] hover:bg-[var(--cta-hover)] transition-colors"
        >
          <span>GET STARTED</span>
          <span aria-hidden="true">→</span>
        </Link>
        <Link
          to="/explorer"
          className="inline-flex items-center justify-center px-6 py-3 font-mono font-semibold text-[11px] uppercase tracking-[0.16em] rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--surface-1)] text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-elevated)] transition-colors"
        >
          TRY CODE EXPLORER
        </Link>
      </div>
    </section>
  );
}
