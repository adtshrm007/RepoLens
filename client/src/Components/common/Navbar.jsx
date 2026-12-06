import { useState } from "react";
import { Link } from "react-router-dom";
import logo from "../../assets/RepoLensLogo.svg";
import { useAuth } from "../../context/AuthContext.jsx";
import ThemeSwitcher from "./ThemeSwitcher.jsx";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { user, logout } = useAuth();

  const navLinks = [
    { href: "#philosophy", code: "01", label: "PHILOSOPHY" },
    { href: "#engine", code: "02", label: "ENGINE" },
    { href: "#preview", code: "03", label: "WORKSPACE" },
    { href: "#architecture", code: "04", label: "GRAPH" },
    { href: "#security", code: "05", label: "SECURITY" },
  ];

  return (
    <nav className="w-full border-b border-[var(--border-default)] bg-[var(--surface-overlay)] backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand Lockup */}
        <Link
          to="/"
          className="flex items-center gap-3 cursor-pointer z-50 shrink-0 group"
          style={{ textDecoration: "none" }}
        >
          <img
            src={logo}
            alt="RepoLens"
            className="w-8 h-8 rounded-[var(--radius-sm)] shrink-0 transition-transform duration-200 group-hover:scale-105"
          />
          <div className="leading-none">
            <div className="font-display font-bold tracking-[-0.02em] text-sm text-[var(--text-primary)] uppercase">
              REPOLENS
            </div>
            <div className="font-mono text-[9px] tracking-[0.2em] text-[var(--text-tertiary)] uppercase mt-0.5">
              SIGNAL &amp; STRUCTURE
            </div>
          </div>
        </Link>

        {/* Coordinate Anchor Links */}
        <div className="hidden lg:flex items-center gap-6 font-mono text-[10px] tracking-[0.16em] text-[var(--text-secondary)]">
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="inline-flex items-center gap-1.5 hover:text-[var(--text-primary)] transition-colors"
              style={{ textDecoration: "none" }}
            >
              <span className="text-[var(--text-tertiary)]">{item.code}</span>
              <span>{item.label}</span>
            </a>
          ))}
        </div>

        {/* Desktop Actions */}
        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          <ThemeSwitcher compact />
          {user ? (
            <div className="flex items-center gap-2.5">
              {!user.githubId && (
                <a
                  href={`${import.meta.env.VITE_API_URL || "http://localhost:3000"}/auth/github`}
                  className="bg-[var(--cta-bg)] text-[var(--cta-fg)] hover:bg-[var(--cta-hover)] rounded-[var(--radius-sm)] text-[10px] font-mono font-bold tracking-[0.14em] px-3.5 py-2 transition-colors flex items-center gap-2 cursor-pointer"
                  style={{ textDecoration: "none" }}
                >
                  CONNECT GITHUB
                </a>
              )}
              <Link
                to="/dashboard"
                style={{ textDecoration: "none" }}
                className="flex items-center gap-2 px-3 py-1.5 rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--surface-1)] hover:border-[var(--border-strong)] transition-colors"
              >
                <span className="w-2 h-2 rounded-full bg-[var(--signal)] shrink-0" />
                <span className="text-[var(--text-primary)] text-[10px] font-mono font-semibold tracking-[0.12em] uppercase">
                  {user.name?.split(" ")[0] || "WORKSPACE"}
                </span>
              </Link>
              <button
                type="button"
                onClick={logout}
                className="text-[var(--text-tertiary)] text-[10px] font-mono tracking-[0.14em] hover:text-[var(--text-primary)] transition-colors cursor-pointer px-1.5"
              >
                SIGN OUT
              </button>
            </div>
          ) : (
            <>
              <Link
                to="/auth"
                style={{ textDecoration: "none" }}
                className="text-[10px] font-mono font-medium tracking-[0.16em] px-3 py-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              >
                SIGN IN
              </Link>
              <Link
                to="/auth"
                style={{ textDecoration: "none" }}
                className="bg-[var(--cta-bg)] text-[var(--cta-fg)] hover:bg-[var(--cta-hover)] rounded-[var(--radius-sm)] text-[10px] font-mono font-bold tracking-[0.16em] px-4 py-2 transition-colors uppercase"
              >
                SIGN UP →
              </Link>
            </>
          )}
        </div>

        {/* Mobile Toggle */}
        <div className="md:hidden flex items-center gap-2 z-50">
          <ThemeSwitcher compact />
          <button
            type="button"
            onClick={() => setIsOpen((o) => !o)}
            aria-label="Toggle navigation menu"
            className="text-[var(--text-primary)] border border-[var(--border-default)] bg-[var(--surface-1)] rounded-[var(--radius-sm)] p-1.5 cursor-pointer"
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

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="md:hidden absolute top-16 left-0 w-full bg-[var(--surface-1)] border-b border-[var(--border-default)] shadow-[var(--shadow-lg)] py-5 px-4 sm:px-6 flex flex-col gap-5 font-mono text-xs tracking-[0.14em]">
          <div className="flex flex-col gap-3 text-[var(--text-secondary)]">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-2 hover:text-[var(--text-primary)] transition-colors"
                style={{ textDecoration: "none" }}
              >
                <span className="text-[var(--text-tertiary)]">{item.code}</span>
                <span>{item.label}</span>
              </a>
            ))}
          </div>
          <div className="flex flex-col gap-3 pt-4 border-t border-[var(--border-subtle)]">
            {user ? (
              <>
                <Link
                  to="/dashboard"
                  onClick={() => setIsOpen(false)}
                  className="bg-[var(--cta-bg)] text-[var(--cta-fg)] rounded-[var(--radius-sm)] font-bold px-4 py-2.5 text-center"
                  style={{ textDecoration: "none" }}
                >
                  OPEN WORKSPACE →
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setIsOpen(false);
                  }}
                  className="text-left text-[var(--text-tertiary)] hover:text-[var(--text-primary)] text-xs cursor-pointer"
                >
                  SIGN OUT
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/auth"
                  onClick={() => setIsOpen(false)}
                  className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  style={{ textDecoration: "none" }}
                >
                  SIGN IN
                </Link>
                <Link
                  to="/auth"
                  onClick={() => setIsOpen(false)}
                  className="bg-[var(--cta-bg)] text-[var(--cta-fg)] rounded-[var(--radius-sm)] font-bold px-4 py-2.5 text-center"
                  style={{ textDecoration: "none" }}
                >
                  LAUNCH V3 →
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
