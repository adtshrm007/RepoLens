import { useState } from "react";
import DashboardLayout from "../Components/common/DashboardLayout.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { useTheme } from "../hooks/useTheme.js";
import {
  PageHeader,
  Card,
  CardHeader,
  Badge,
  Button,
  Select,
  ConfirmDialog,
} from "../Components/ui/index.js";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

const THEME_OPTIONS = [
  {
    id: "light",
    label: "Light",
    description: "Clean neutral daylight surface palette",
  },
  {
    id: "dark",
    label: "Dark",
    description: "Low-glare technical dark palette",
  },
  {
    id: "system",
    label: "System",
    description: "Follows your operating system preference",
  },
];

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const { theme, resolvedTheme, setTheme } = useTheme();

  const [sidebarDefault, setSidebarDefault] = useState(() => {
    try {
      return localStorage.getItem("repolens-sidebar-collapsed") === "true"
        ? "collapsed"
        : "expanded";
    } catch {
      return "expanded";
    }
  });

  const [density, setDensity] = useState(() => {
    try {
      const saved = localStorage.getItem("repolens-density");
      if (saved === "compact" || saved === "balanced") return saved;
    } catch {
      // ignore
    }
    return "balanced";
  });

  const [confirmLogoutOpen, setConfirmLogoutOpen] = useState(false);

  const handleThemeChange = (mode) => {
    setTheme(mode);
    toast.success(`Theme switched to ${mode}`);
  };

  const handleSidebarDefaultChange = (value) => {
    setSidebarDefault(value);
    try {
      localStorage.setItem("repolens-sidebar-collapsed", String(value === "collapsed"));
    } catch {
      // ignore
    }
    toast.success(`Default sidebar set to ${value} (applies on next layout mount)`);
  };

  const handleDensityChange = (value) => {
    setDensity(value);
    document.documentElement.setAttribute("data-density", value);
    try {
      localStorage.setItem("repolens-density", value);
    } catch {
      // ignore
    }
    toast.success(`Display density set to ${value}`);
  };

  const isGitHubLinked = Boolean(user?.githubId || user?.provider === "GITHUB");

  return (
    <DashboardLayout>
      <div className="space-y-5 max-w-[880px] mx-auto page-enter">
        <PageHeader
          eyebrow="Settings"
          title="Workspace & Account Settings"
          description="Manage your connected account, GitHub integration, theme preferences, and active session."
        />

        {/* 1. Account */}
        <Card padding="md">
          <CardHeader
            title="Account"
            description="Authenticated identity provided by your sign-in provider"
            action={
              <Badge tone="neutral" mono size="sm">
                {user?.provider || "LOCAL"}
              </Badge>
            }
          />
          <div className="flex items-center gap-4">
            {user?.profilePic ? (
              <img
                src={user.profilePic}
                alt={user.name || "User avatar"}
                className="w-14 h-14 rounded-full object-cover border border-[var(--border-default)] shrink-0"
              />
            ) : (
              <div className="w-14 h-14 rounded-full bg-[var(--accent-subtle)] text-[var(--accent)] border border-[var(--accent-muted)] flex items-center justify-center font-mono text-lg font-bold shrink-0">
                {user?.name?.[0]?.toUpperCase() || "U"}
              </div>
            )}
            <div className="min-w-0 space-y-1">
              <div className="text-sm font-semibold text-[var(--text-primary)] truncate">
                {user?.name || "Unknown User"}
              </div>
              <div className="font-mono text-xs text-[var(--text-secondary)] truncate">
                {user?.email || "No email"}
              </div>
              {user?.username && (
                <div className="font-mono text-xs text-[var(--text-tertiary)]">
                  @{user.username}
                </div>
              )}
            </div>
          </div>
        </Card>

        {/* 2. GitHub Integration */}
        <Card padding="md">
          <CardHeader
            title="GitHub Integration"
            description="OAuth access for listing repositories, browsing file trees, and running scans"
          />
          <div className="p-3.5 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-2)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-[var(--radius-md)] bg-[var(--surface-1)] border border-[var(--border-default)] flex items-center justify-center text-[var(--text-primary)] shrink-0">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
                </svg>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[13px] font-medium text-[var(--text-primary)]">
                    GitHub Repository Access
                  </span>
                  <Badge tone={isGitHubLinked ? "success" : "warning"} dot size="sm">
                    {isGitHubLinked ? "Connected" : "Not connected"}
                  </Badge>
                </div>
                <div className="text-xs text-[var(--text-secondary)] mt-0.5">
                  {isGitHubLinked
                    ? user?.username
                      ? `Authorized as @${user.username}`
                      : "GitHub OAuth token linked"
                    : "Link GitHub to scan private and public repositories."}
                </div>
              </div>
            </div>

            <a href={`${API_URL}/auth/github`} style={{ textDecoration: "none" }}>
              <Button variant={isGitHubLinked ? "outline" : "primary"} size="sm">
                {isGitHubLinked ? "Reconnect GitHub" : "Connect GitHub"}
              </Button>
            </a>
          </div>
        </Card>

        {/* 3. Appearance & Theme Preference */}
        <Card padding="md" className="space-y-4">
          <CardHeader
            title="Appearance"
            description={`Active color scheme: ${resolvedTheme} mode`}
          />

          <div>
            <div className="text-xs font-medium text-[var(--text-secondary)] mb-2">
              Theme Preference
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {THEME_OPTIONS.map((opt) => {
                const active = theme === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleThemeChange(opt.id)}
                    className={`p-3 rounded-[var(--radius-md)] border text-left cursor-pointer transition-all ${
                      active
                        ? "border-[var(--accent)] bg-[var(--accent-subtle)]"
                        : "border-[var(--border-default)] bg-[var(--surface-2)] hover:border-[var(--border-strong)]"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[13px] font-semibold text-[var(--text-primary)]">
                        {opt.label}
                      </span>
                      {active && (
                        <Badge tone="accent" size="sm">
                          Active
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] m-0">
                      {opt.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </Card>

        {/* 4. Display Preferences */}
        <Card padding="md">
          <CardHeader
            title="Display Preferences"
            description="Persisted locally in your browser"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Table & Row Density"
              value={density}
              onChange={(e) => handleDensityChange(e.target.value)}
              options={[
                { value: "balanced", label: "Balanced (Default)" },
                { value: "compact", label: "Compact" },
              ]}
              hint="Controls vertical spacing in data tables."
            />
            <Select
              label="Sidebar Default State"
              value={sidebarDefault}
              onChange={(e) => handleSidebarDefaultChange(e.target.value)}
              options={[
                { value: "expanded", label: "Expanded (240px)" },
                { value: "collapsed", label: "Collapsed (64px)" },
              ]}
              hint="Sets the initial desktop sidebar width."
            />
          </div>
        </Card>

        {/* 5. Session Management */}
        <Card padding="md" className="space-y-4">
          <CardHeader
            title="Session Management"
            description="Keyboard navigation shortcuts and active authentication session"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {[
              { key: "⌘K / Ctrl+K", label: "Open Global Search & Command Palette" },
              { key: "G then D", label: "Go to Overview" },
              { key: "G then R", label: "Go to Repositories" },
              { key: "G then A", label: "Go to Scans History" },
            ].map((s) => (
              <div
                key={s.key}
                className="flex items-center justify-between px-3 py-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-2)]"
              >
                <span className="text-xs text-[var(--text-secondary)]">{s.label}</span>
                <kbd className="font-mono text-[10px] text-[var(--text-primary)] bg-[var(--surface-1)] border border-[var(--border-default)] px-1.5 py-0.5 rounded-[var(--radius-xs)]">
                  {s.key}
                </kbd>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-[13px] font-medium text-[var(--text-primary)]">
                Sign out of RepoLens
              </div>
              <div className="text-xs text-[var(--text-secondary)]">
                Clears your authentication cookies and ends the current session.
              </div>
            </div>
            <Button
              variant="danger"
              size="md"
              onClick={() => setConfirmLogoutOpen(true)}
            >
              Sign Out
            </Button>
          </div>
        </Card>
      </div>

      <ConfirmDialog
        isOpen={confirmLogoutOpen}
        onClose={() => setConfirmLogoutOpen(false)}
        onConfirm={logout}
        title="Sign out of RepoLens?"
        description="You will need to sign in again to access repositories and scan reports."
        confirmLabel="Sign Out"
        danger
      />
    </DashboardLayout>
  );
}
