import { useState } from 'react';
import { Link } from 'react-router-dom';
import logo from "../../assets/RepoLensLogo.svg";
import { useAuth } from '../../context/AuthContext.jsx';
import ThemeSwitcher from './ThemeSwitcher.jsx';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { user, logout } = useAuth();

  return (
    <nav className="w-full border-b border-[var(--border-default)] bg-[var(--surface-overlay)] backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 cursor-pointer z-50 shrink-0" style={{ textDecoration: 'none' }}>
          <img
            src={logo}
            alt="RepoLens"
            className="w-7 h-7 rounded-[var(--radius-sm)] shrink-0"
          />
          <span className="text-[var(--text-primary)] font-mono font-bold tracking-[0.16em] text-sm">
            REPOLENS
          </span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-7 text-[10px] font-mono uppercase tracking-[0.16em] text-[var(--text-secondary)]">
          <a href="#preview" className="hover:text-[var(--text-primary)] transition-colors cursor-pointer">WORKSPACE</a>
          <a href="#workflow" className="hover:text-[var(--text-primary)] transition-colors cursor-pointer">WORKFLOW</a>
          <a href="#features" className="hover:text-[var(--text-primary)] transition-colors cursor-pointer">FEATURES</a>
          <Link to="/dependencies" className="hover:text-[var(--text-primary)] transition-colors cursor-pointer">DEP GRAPH</Link>
          <Link to="/explorer" className="hover:text-[var(--text-primary)] transition-colors cursor-pointer">EXPLORER</Link>
        </div>

        {/* Actions (Desktop) */}
        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          <ThemeSwitcher compact />
          {user ? (
            // --- Logged in state ---
            <div className="flex items-center gap-3">
              {!user.githubId && (
                <a
                  href={`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/auth/github`}
                  className="bg-[var(--cta-bg)] text-[var(--cta-fg)] hover:bg-[var(--cta-hover)] rounded-[var(--radius-sm)] text-[10px] font-mono font-bold tracking-[0.14em] px-3.5 py-2 transition-colors flex items-center gap-2 cursor-pointer"
                >
                  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
                  </svg>
                  CONNECT GITHUB
                </a>
              )}
              <Link
                to="/dashboard"
                className="flex items-center gap-2 group cursor-pointer px-2.5 py-1.5 rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--surface-1)] hover:border-[var(--border-strong)] transition-colors"
              >
                {user.profilePic ? (
                  <img
                    src={user.profilePic}
                    alt={user.name}
                    className="w-5 h-5 rounded-full border border-[var(--border-default)]"
                  />
                ) : (
                  <div className="w-5 h-5 rounded-full bg-[var(--accent-subtle)] border border-[var(--accent-muted)] flex items-center justify-center text-[var(--accent)] text-[10px] font-mono font-bold">
                    {user.name?.[0]?.toUpperCase() || 'U'}
                  </div>
                )}
                <span className="text-[var(--text-secondary)] text-[10px] font-mono tracking-[0.12em] group-hover:text-[var(--text-primary)] transition-colors">
                  {user.name?.split(' ')[0]?.toUpperCase() || 'DASHBOARD'}
                </span>
              </Link>
              <button
                onClick={logout}
                className="text-[var(--text-tertiary)] text-[10px] font-mono tracking-[0.12em] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                SIGN OUT
              </button>
            </div>
          ) : (
            // --- Logged out state ---
            <>
              <Link
                to="/auth"
                className="text-[10px] font-mono tracking-[0.14em] px-3 py-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                SIGN IN
              </Link>
              <Link
                to="/auth"
                className="bg-[var(--cta-bg)] text-[var(--cta-fg)] hover:bg-[var(--cta-hover)] rounded-[var(--radius-sm)] text-[10px] font-mono font-bold tracking-[0.14em] px-4 py-2 transition-colors flex items-center gap-2 cursor-pointer"
              >
                <span>GET STARTED</span>
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <div className="md:hidden flex items-center gap-2 z-50">
          <ThemeSwitcher compact />
          <button
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle menu"
            className="text-[var(--text-primary)] border border-[var(--border-default)] bg-[var(--surface-1)] rounded-[var(--radius-sm)] focus:outline-none p-1.5 cursor-pointer"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {isOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {isOpen && (
        <div className="md:hidden absolute top-16 left-0 w-full bg-[var(--surface-1)] border-b border-[var(--border-default)] shadow-[var(--shadow-lg)] py-5 px-4 sm:px-6 flex flex-col gap-5 font-mono text-xs tracking-[0.14em]">
          <div className="flex flex-col gap-3.5 text-[var(--text-secondary)]">
            <a href="#preview" className="hover:text-[var(--text-primary)] transition-colors block" onClick={() => setIsOpen(false)}>WORKSPACE</a>
            <a href="#workflow" className="hover:text-[var(--text-primary)] transition-colors block" onClick={() => setIsOpen(false)}>WORKFLOW</a>
            <a href="#features" className="hover:text-[var(--text-primary)] transition-colors block" onClick={() => setIsOpen(false)}>FEATURES</a>
            <Link to="/dependencies" className="hover:text-[var(--text-primary)] transition-colors block" onClick={() => setIsOpen(false)}>DEP GRAPH</Link>
            <Link to="/explorer" className="hover:text-[var(--text-primary)] transition-colors block" onClick={() => setIsOpen(false)}>EXPLORER</Link>
          </div>
          <div className="flex flex-col gap-3 pt-4 border-t border-[var(--border-subtle)]">
            {user ? (
              <>
                <div className="flex items-center gap-3">
                  {user.profilePic ? (
                    <img src={user.profilePic} alt={user.name} className="w-7 h-7 rounded-full border border-[var(--border-default)]" />
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-[var(--accent-subtle)] border border-[var(--accent-muted)] flex items-center justify-center text-[var(--accent)] text-[11px] font-bold">
                      {user.name?.[0]?.toUpperCase() || 'U'}
                    </div>
                  )}
                  <span className="text-[var(--text-primary)] text-xs">{user.name}</span>
                </div>
                {!user.githubId && (
                  <a
                    href={`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/auth/github`}
                    className="bg-[var(--cta-bg)] text-[var(--cta-fg)] rounded-[var(--radius-sm)] font-bold px-4 py-2.5 text-center w-full hover:bg-[var(--cta-hover)] transition-colors text-xs"
                    onClick={() => setIsOpen(false)}
                  >
                    CONNECT GITHUB
                  </a>
                )}
                <Link to="/dashboard" className="text-[var(--text-primary)] hover:text-[var(--accent)] transition-colors" onClick={() => setIsOpen(false)}>
                  OPEN DASHBOARD →
                </Link>
                <button onClick={() => { logout(); setIsOpen(false); }} className="text-left text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors text-xs cursor-pointer">
                  SIGN OUT
                </button>
              </>
            ) : (
              <>
                <Link to="/auth" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors" onClick={() => setIsOpen(false)}>
                  SIGN IN
                </Link>
                <Link
                  to="/auth"
                  className="bg-[var(--cta-bg)] text-[var(--cta-fg)] rounded-[var(--radius-sm)] font-bold px-4 py-2.5 text-center w-full hover:bg-[var(--cta-hover)] transition-colors block"
                  onClick={() => setIsOpen(false)}
                >
                  GET STARTED
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
