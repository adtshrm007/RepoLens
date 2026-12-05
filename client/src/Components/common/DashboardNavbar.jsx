import { useMemo } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import Breadcrumbs from "../ui/Breadcrumbs.jsx";
import Dropdown from "../ui/Dropdown.jsx";
import IconButton from "../ui/IconButton.jsx";
import Tooltip from "../ui/Tooltip.jsx";
import ThemeSwitcher from "./ThemeSwitcher.jsx";

function useRouteBreadcrumbs() {
  const { pathname } = useLocation();
  const params = useParams();

  return useMemo(() => {
    const base = [{ label: "RepoLens", to: "/dashboard" }];

    if (pathname === "/dashboard") {
      return [...base, { label: "Overview" }];
    }
    if (pathname === "/repositories") {
      return [...base, { label: "Repositories" }];
    }
    if (pathname.startsWith("/repositories/") && params.owner && params.repo) {
      return [
        ...base,
        { label: "Repositories", to: "/repositories" },
        { label: `${params.owner}/${params.repo}` },
      ];
    }
    if (pathname === "/analysis") {
      return [...base, { label: "Scans" }];
    }
    if (pathname.startsWith("/scan/") && params.id) {
      return [
        ...base,
        { label: "Scans", to: "/analysis" },
        { label: `Scan ${params.id.substring(0, 8)}` },
      ];
    }
    if (pathname === "/security") {
      return [...base, { label: "Security" }];
    }
    if (pathname === "/dependencies") {
      return [...base, { label: "Dependencies" }];
    }
    if (pathname === "/compare") {
      return [...base, { label: "Comparison" }];
    }
    if (pathname === "/explorer") {
      return [...base, { label: "Code Explorer" }];
    }
    if (pathname === "/settings") {
      return [...base, { label: "Settings" }];
    }

    return base;
  }, [pathname, params.owner, params.repo, params.id]);
}

export default function DashboardNavbar({ toggleSidebar, onSearchOpen }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const breadcrumbs = useRouteBreadcrumbs();

  const profileMenuItems = [
    { header: user?.email || user?.username || "Signed in" },
    {
      id: "explorer",
      label: "Code Explorer",
      onClick: () => navigate("/explorer"),
      icon: (
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 6.75L22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3l-4.5 16.5" />
        </svg>
      ),
    },
    {
      id: "settings",
      label: "Settings",
      onClick: () => navigate("/settings"),
      icon: (
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
    },
    { divider: true },
    {
      id: "logout",
      label: "Sign out",
      danger: true,
      onClick: logout,
      icon: (
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
        </svg>
      ),
    },
  ];

  return (
    <header
      className="h-[var(--topbar-height)] shrink-0 bg-[var(--surface-1)] border-b border-[var(--border-default)] flex items-center px-3 sm:px-5 md:px-6"
      style={{ zIndex: "var(--z-topbar)" }}
    >
      <div className="w-full max-w-[1360px] mx-auto flex items-center justify-between gap-2 sm:gap-3 min-w-0">
        {/* Left: Mobile Menu + Breadcrumbs */}
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <IconButton
            size="sm"
            variant="outline"
            label="Toggle navigation menu"
            onClick={toggleSidebar}
            className="md:hidden shrink-0"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </IconButton>

          <div className="min-w-0 truncate">
            <Breadcrumbs items={breadcrumbs} />
          </div>
        </div>

        {/* Right: Global Search, Command Palette, Theme Switcher, Profile */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Global Search trigger */}
          <button
            type="button"
            onClick={onSearchOpen}
            className="hidden sm:flex items-center gap-2 h-8 px-2.5 w-48 lg:w-64 rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--surface-2)] text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
          >
            <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
            </svg>
            <span className="flex-1 text-left text-xs truncate">Search repos, scans...</span>
            <kbd className="font-mono text-[10px] text-[var(--text-tertiary)] bg-[var(--surface-1)] border border-[var(--border-default)] px-1.5 py-0.2 rounded-[var(--radius-xs)]">
              ⌘K
            </kbd>
          </button>

          {/* Command Palette Icon Entry (visible on mobile & desktop) */}
          <Tooltip content="Command palette (⌘K)" side="bottom">
            <IconButton
              size="sm"
              variant="outline"
              label="Open command palette"
              onClick={onSearchOpen}
              className="h-8 w-8"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 7.5l3 2.25-3 2.25m4.5 0h3m-9 8.25h13.5A2.25 2.25 0 0021 18V6a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 6v12a2.25 2.25 0 002.25 2.25z" />
              </svg>
            </IconButton>
          </Tooltip>

          {/* Theme Switcher */}
          <ThemeSwitcher />

          {/* User Profile Menu */}
          <Dropdown
            align="right"
            width="w-56"
            items={profileMenuItems}
            trigger={
              <button
                type="button"
                aria-label="Open user menu"
                className="h-8 pl-1.5 pr-2 inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--surface-1)] hover:bg-[var(--surface-elevated)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
              >
                {user?.profilePic ? (
                  <img
                    src={user.profilePic}
                    alt={user.name || "User"}
                    className="w-5 h-5 rounded-full object-cover border border-[var(--border-default)] shrink-0"
                  />
                ) : (
                  <div className="w-5 h-5 rounded-full bg-[var(--accent-subtle)] text-[var(--accent)] flex items-center justify-center font-mono text-[10px] font-bold shrink-0">
                    {user?.name?.[0]?.toUpperCase() || "U"}
                  </div>
                )}
                <span className="hidden md:inline text-xs font-medium text-[var(--text-primary)] max-w-[110px] truncate">
                  {user?.username || user?.name || "Account"}
                </span>
                <svg className="w-3 h-3 text-[var(--text-tertiary)]" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                </svg>
              </button>
            }
          />
        </div>
      </div>
    </header>
  );
}
