import { Link } from "react-router-dom";
import logo from "../../assets/RepoLensLogo.svg";

export default function Footer() {
  return (
    <footer className="w-full pt-14 pb-8 px-4 sm:px-6 bg-[var(--bg-subtle)]">
      <div className="max-w-[1320px] mx-auto grid grid-cols-1 md:grid-cols-12 gap-10 mb-14">
        {/* Brand */}
        <div className="md:col-span-4 space-y-4">
          <Link
            to="/"
            style={{ textDecoration: "none" }}
            className="inline-flex items-center gap-3 group"
          >
            <img src={logo} alt="RepoLens" className="w-7 h-7 rounded-[var(--radius-sm)] shrink-0 transition-transform duration-150 group-hover:scale-105" />
            <div className="leading-none">
              <div className="font-display font-bold tracking-[-0.02em] text-sm text-[var(--text-primary)] uppercase">
                REPOLENS
              </div>
              <div className="font-mono text-[9px] tracking-[0.2em] text-[var(--text-tertiary)] uppercase mt-0.5">
                SIGNAL &amp; STRUCTURE
              </div>
            </div>
          </Link>
          <p className="font-sans text-xs text-[var(--text-secondary)] leading-relaxed max-w-xs m-0">
            See Beyond the Code. Deterministic repository analysis, interactive dependency visualization, and security posture audits.
          </p>
        </div>

        {/* Navigation Blueprint */}
        <div className="md:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-8 font-mono text-[11px]">
          <div>
            <h4 className="text-[var(--text-primary)] font-bold text-[10px] tracking-[0.18em] uppercase mb-4">
              WORKSTATION
            </h4>
            <ul className="space-y-2.5 list-none p-0 m-0">
              <li><Link to="/dashboard" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">Overview</Link></li>
              <li><Link to="/repositories" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">Repositories</Link></li>
              <li><Link to="/security" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">Security Posture</Link></li>
              <li><Link to="/dependencies" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">Dependency Graph</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-[var(--text-primary)] font-bold text-[10px] tracking-[0.18em] uppercase mb-4">
              TOOLS
            </h4>
            <ul className="space-y-2.5 list-none p-0 m-0">
              <li><Link to="/explorer" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">Code Explorer</Link></li>
              <li><Link to="/analysis" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">Scan History</Link></li>
              <li><Link to="/compare" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">Compare Scans</Link></li>
              <li><Link to="/settings" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">Settings</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-[var(--text-primary)] font-bold text-[10px] tracking-[0.18em] uppercase mb-4">
              SECTIONS
            </h4>
            <ul className="space-y-2.5 list-none p-0 m-0">
              <li><a href="#philosophy" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">01 Philosophy</a></li>
              <li><a href="#engine" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">02 Engine</a></li>
              <li><a href="#architecture" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">04 Dependency Graph</a></li>
              <li><Link to="/auth" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">Sign In / OAuth</Link></li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Rule */}
      <div className="max-w-[1320px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-[var(--border-default)] pt-6 font-mono text-[10px] text-[var(--text-tertiary)] uppercase tracking-[0.16em]">
        <span>© 2026 REPOLENS V3 · SIGNAL &amp; STRUCTURE</span>
        <span>OBSIDIAN · BONE · SIGNAL LIME</span>
      </div>
    </footer>
  );
}
