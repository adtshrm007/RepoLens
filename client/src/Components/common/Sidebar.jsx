import { NavLink, useNavigate } from "react-router-dom";
import logo from "../../assets/RepoLensLogo.svg";
import Tooltip from "../ui/Tooltip.jsx";

const NAV_ITEMS = [
  {
    path: "/dashboard",
    label: "Overview",
    end: true,
    icon: (
      <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </svg>
    ),
  },
  {
    path: "/repositories",
    label: "Repositories",
    icon: (
      <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75m-8.69-6.44l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 01-1.06-.44z" />
      </svg>
    ),
  },
  {
    path: "/analysis",
    label: "Scans",
    icon: (
      <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
      </svg>
    ),
  },
  {
    path: "/security",
    label: "Security",
    icon: (
      <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
      </svg>
    ),
  },
  {
    path: "/dependencies",
    label: "Dependencies",
    icon: (
      <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 21L3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5" />
      </svg>
    ),
  },
  {
    path: "/compare",
    label: "Comparison",
    icon: (
      <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
      </svg>
    ),
  },
  {
    path: "/settings",
    label: "Settings",
    icon: (
      <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  },
];

export default function Sidebar({
  isOpen,
  setIsOpen,
  collapsed,
  onToggleCollapse,
  onSearchOpen,
}) {
  const navigate = useNavigate();

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-[var(--backdrop)] md:hidden"
          style={{ zIndex: "var(--z-sidebar)" }}
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside
        aria-label="Primary navigation"
        className={`fixed left-0 top-0 h-full flex flex-col bg-[var(--surface-1)] border-r border-[var(--border-default)] transition-all duration-[var(--transition-base)] md:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        style={{
          width: collapsed ? "var(--sidebar-collapsed-width)" : "var(--sidebar-width)",
          zIndex: "calc(var(--z-sidebar) + 1)",
        }}
      >
        {/* Brand Header */}
        <div
          className={`h-[var(--topbar-height)] flex items-center shrink-0 border-b border-[var(--border-subtle)] ${
            collapsed ? "justify-center px-2" : "justify-between px-4"
          }`}
        >
          <button
            type="button"
            title="Go to Home page"
            aria-label="Go to Home page"
            onClick={() => {
              navigate("/");
              setIsOpen(false);
            }}
            className="flex items-center gap-2.5 min-w-0 cursor-pointer bg-transparent border-none p-0 text-left group"
          >
            <img
              src={logo}
              alt="RepoLens"
              className="w-7 h-7 rounded-[var(--radius-sm)] shrink-0 transition-transform duration-150 group-hover:scale-105"
            />
            {!collapsed && (
              <div className="min-w-0">
                <div className="font-display text-xs font-bold tracking-[-0.01em] uppercase text-[var(--text-primary)] leading-tight truncate">
                  REPOLENS
                </div>
                <div className="text-[9px] font-mono tracking-[0.18em] uppercase text-[var(--text-tertiary)] leading-tight">
                  SIGNAL // V3
                </div>
              </div>
            )}
          </button>

          {!collapsed && (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
              className="hidden md:inline-flex items-center justify-center w-6 h-6 rounded-[var(--radius-xs)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-elevated)] transition-colors cursor-pointer"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M18.75 19.5l-7.5-7.5 7.5-7.5m-6 15L5.25 12l7.5-7.5" />
              </svg>
            </button>
          )}
        </div>

        {/* Search / Command Trigger & Expand Control */}
        <div className={`px-2.5 pt-3 pb-1.5 ${collapsed ? "flex flex-col items-center gap-1.5" : ""}`}>
          {collapsed ? (
            <>
              <Tooltip content="Expand sidebar" side="right">
                <button
                  type="button"
                  onClick={onToggleCollapse}
                  aria-label="Expand sidebar"
                  className="hidden md:flex items-center justify-center w-9 h-9 rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--surface-2)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-elevated)] transition-colors cursor-pointer"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 4.5l7.5 7.5-7.5 7.5m-6-15l7.5 7.5-7.5 7.5" />
                  </svg>
                </button>
              </Tooltip>

              <Tooltip content="Search / Command (⌘K)" side="right">
                <button
                  type="button"
                  onClick={onSearchOpen}
                  aria-label="Open command palette"
                  className="w-9 h-9 flex items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--surface-2)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-elevated)] transition-colors cursor-pointer"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                  </svg>
                </button>
              </Tooltip>
            </>
          ) : (
            <button
              type="button"
              onClick={onSearchOpen}
              className="w-full h-8 px-2.5 flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--surface-2)] text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
            >
              <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
              </svg>
              <span className="flex-1 text-left text-xs">Search...</span>
              <kbd className="font-mono text-[10px] text-[var(--text-tertiary)] bg-[var(--surface-1)] border border-[var(--border-default)] px-1.5 py-0.2 rounded-[var(--radius-xs)]">
                ⌘K
              </kbd>
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav
          className={
            collapsed
              ? "flex-1 px-2.5 py-2 flex flex-col items-center gap-1.5 overflow-visible"
              : "flex-1 px-2.5 py-2 overflow-y-auto custom-scrollbar flex flex-col gap-0.5"
          }
        >
          {NAV_ITEMS.map((item) => {
            const linkEl = (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                onClick={() => setIsOpen(false)}
                style={{ textDecoration: "none" }}
                className={({ isActive }) =>
                  collapsed
                    ? `group w-9 h-9 flex items-center justify-center rounded-[var(--radius-sm)] border transition-colors duration-[var(--transition-fast)] ${
                        isActive
                          ? "bg-[var(--accent-subtle)] text-[var(--accent)] border-[var(--signal)] shadow-[var(--shadow-xs)]"
                          : "border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-elevated)] hover:border-[var(--border-default)]"
                      }`
                    : `group flex items-center px-2.5 gap-2.5 h-9 rounded-[var(--radius-sm)] font-mono text-[11px] uppercase tracking-[0.08em] font-medium border-l-2 transition-colors duration-[var(--transition-fast)] ${
                        isActive
                          ? "bg-[var(--accent-subtle)] text-[var(--accent)] border-[var(--signal)] font-semibold"
                          : "text-[var(--text-secondary)] border-transparent hover:text-[var(--text-primary)] hover:bg-[var(--surface-elevated)]"
                      }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={`inline-flex items-center justify-center ${
                        isActive
                          ? "text-[var(--accent)]"
                          : "text-[var(--text-tertiary)] group-hover:text-[var(--text-primary)]"
                      }`}
                    >
                      {item.icon}
                    </span>
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </>
                )}
              </NavLink>
            );

            return collapsed ? (
              <Tooltip key={item.path} content={item.label} side="right">
                {linkEl}
              </Tooltip>
            ) : (
              linkEl
            );
          })}
        </nav>

        {/* Bottom Code Explorer Quick Link */}
        <div
          className={`p-2.5 border-t border-[var(--border-subtle)] flex ${
            collapsed ? "flex-col items-center" : "flex-col gap-1"
          }`}
        >
          {(() => {
            const explorerLink = (
              <NavLink
                to="/explorer"
                onClick={() => setIsOpen(false)}
                style={{ textDecoration: "none" }}
                className={({ isActive }) =>
                  collapsed
                    ? `w-9 h-9 flex items-center justify-center rounded-[var(--radius-sm)] border transition-colors ${
                        isActive
                          ? "bg-[var(--accent-subtle)] text-[var(--accent)] border-[var(--signal)] shadow-[var(--shadow-xs)]"
                          : "border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-elevated)] hover:border-[var(--border-default)]"
                      }`
                    : `flex items-center px-2.5 gap-2.5 h-8 rounded-[var(--radius-sm)] font-mono text-[11px] uppercase tracking-[0.08em] font-medium border-l-2 transition-colors ${
                        isActive
                          ? "bg-[var(--accent-subtle)] text-[var(--accent)] border-[var(--signal)] font-semibold"
                          : "text-[var(--text-tertiary)] border-transparent hover:text-[var(--text-primary)] hover:bg-[var(--surface-elevated)]"
                      }`
                }
              >
                <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 6.75L22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3l-4.5 16.5" />
                </svg>
                {!collapsed && <span className="truncate">Code Explorer</span>}
              </NavLink>
            );

            return collapsed ? (
              <Tooltip content="Code Explorer" side="right">
                {explorerLink}
              </Tooltip>
            ) : (
              explorerLink
            );
          })()}
        </div>
      </aside>
    </>
  );
}
