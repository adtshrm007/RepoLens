import { Link } from 'react-router-dom';
import logo from "../../assets/RepoLensLogo.svg";

export default function Footer() {
  return (
    <footer className="w-full border-t border-[var(--border-default)] pt-14 pb-8 px-4 sm:px-6 bg-[var(--bg-subtle)]">
      <div className="max-w-[1200px] mx-auto grid grid-cols-1 md:grid-cols-4 gap-10 mb-14">
        {/* Brand */}
        <div className="col-span-1">
          <div className="flex items-center gap-2.5 mb-4">
            <img
              src={logo}
              alt="RepoLens"
              className="w-6 h-6 rounded-[var(--radius-sm)] shrink-0"
            />
            <span className="text-[var(--text-primary)] font-mono font-bold tracking-[0.16em] text-xs">
              REPOLENS
            </span>
          </div>
          <p className="text-[11px] font-mono text-[var(--text-secondary)] leading-relaxed max-w-[240px]">
            Code intelligence platform for dependency visualization, weighted health scoring, and security posture audits.
          </p>
        </div>

        {/* Links */}
        <div className="col-span-1 md:col-span-3 grid grid-cols-2 sm:grid-cols-3 gap-8">
          <div>
            <h4 className="text-[var(--text-primary)] font-mono font-bold text-[10px] tracking-[0.16em] uppercase mb-4">
              WORKSPACE
            </h4>
            <ul className="space-y-2.5 text-[11px] font-mono">
              <li><Link to="/dashboard" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">Overview</Link></li>
              <li><Link to="/repositories" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">Repositories</Link></li>
              <li><Link to="/security" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">Security Posture</Link></li>
              <li><Link to="/dependencies" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">Dependency Graph</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-[var(--text-primary)] font-mono font-bold text-[10px] tracking-[0.16em] uppercase mb-4">
              MODULES
            </h4>
            <ul className="space-y-2.5 text-[11px] font-mono">
              <li><Link to="/explorer" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">Code Explorer</Link></li>
              <li><Link to="/analysis" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">Scan History</Link></li>
              <li><Link to="/compare" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">Compare Scans</Link></li>
              <li><Link to="/settings" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">Settings</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-[var(--text-primary)] font-mono font-bold text-[10px] tracking-[0.16em] uppercase mb-4">
              ACCOUNT
            </h4>
            <ul className="space-y-2.5 text-[11px] font-mono">
              <li><Link to="/auth" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">Sign In</Link></li>
              <li><Link to="/auth" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">Create Account</Link></li>
              <li><a href="#preview" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">Workspace Preview</a></li>
              <li><a href="#features" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">Capabilities</a></li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="max-w-[1200px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-[var(--border-default)] pt-6">
        <div className="text-[10px] font-mono text-[var(--text-tertiary)] uppercase tracking-[0.14em]">
          © 2026 REPOLENS V2 · CODE INTELLIGENCE PLATFORM
        </div>
        <div className="flex items-center gap-5 text-[10px] font-mono text-[var(--text-tertiary)] uppercase tracking-[0.14em]">
          <a href="#preview" className="hover:text-[var(--text-secondary)] transition-colors">WORKSPACE</a>
          <a href="#workflow" className="hover:text-[var(--text-secondary)] transition-colors">WORKFLOW</a>
          <a href="#features" className="hover:text-[var(--text-secondary)] transition-colors">FEATURES</a>
        </div>
      </div>
    </footer>
  );
}
