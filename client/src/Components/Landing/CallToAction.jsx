import { Link } from 'react-router-dom';

export default function CallToAction() {
  return (
    <section className="w-full border-t border-[var(--border-default)] bg-[var(--surface-1)]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-14 sm:py-16 flex flex-col items-center text-center">
        <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-[var(--accent)] mb-3">
          Ready To Inspect
        </div>
        <h2 className="text-2xl sm:text-4xl md:text-5xl font-mono font-bold tracking-tight text-[var(--text-primary)] mb-5 leading-tight uppercase max-w-3xl">
          Stop Guessing.{' '}
          <span className="text-[var(--text-secondary)]">Understand Your Repository.</span>
        </h2>

        <p className="text-xs sm:text-sm font-mono text-[var(--text-secondary)] max-w-lg mb-8 leading-relaxed">
          Connect GitHub or analyze files directly to inspect health trends, security findings, and dependency architecture.
        </p>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto max-w-xs sm:max-w-none">
          <Link
            to="/auth"
            className="bg-[var(--cta-bg)] text-[var(--cta-fg)] hover:bg-[var(--cta-hover)] rounded-[var(--radius-sm)] text-[11px] font-mono font-bold tracking-[0.16em] px-7 py-3 transition-colors text-center uppercase"
          >
            Get Started →
          </Link>
          <Link
            to="/explorer"
            className="bg-[var(--surface-2)] border border-[var(--border-default)] text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-elevated)] rounded-[var(--radius-sm)] text-[11px] font-mono font-semibold tracking-[0.16em] px-7 py-3 transition-colors text-center uppercase"
          >
            Try Code Explorer
          </Link>
        </div>
      </div>
    </section>
  );
}
