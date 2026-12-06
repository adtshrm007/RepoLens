import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api.js";
import { useTheme } from "../../hooks/useTheme.js";

export default function GlobalSearch({ isOpen, onClose }) {
  if (!isOpen) return null;
  return <GlobalSearchModal onClose={onClose} />;
}

function GlobalSearchModal({ onClose }) {
  const [query, setQuery] = useState("");
  const [repos, setRepos] = useState([]);
  const [results, setResults] = useState({ scans: [], findings: [], files: [] });
  const [loading, setLoading] = useState(false);
  const [activeSection, setActiveSection] = useState("all");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const { setTheme, theme } = useTheme();

  const quickCommands = useMemo(
    () => [
      { id: "nav-overview", group: "Navigate", label: "Overview", shortcut: "G D", action: () => navigate("/dashboard") },
      { id: "nav-repos", group: "Navigate", label: "Repositories", shortcut: "G R", action: () => navigate("/repositories") },
      { id: "nav-scans", group: "Navigate", label: "Scans & History", shortcut: "G A", action: () => navigate("/analysis") },
      { id: "nav-security", group: "Navigate", label: "Security Posture", action: () => navigate("/security") },
      { id: "nav-deps", group: "Navigate", label: "Dependencies", action: () => navigate("/dependencies") },
      { id: "nav-compare", group: "Navigate", label: "Compare Scans", action: () => navigate("/compare") },
      { id: "nav-explorer", group: "Navigate", label: "Code Explorer", action: () => navigate("/explorer") },
      { id: "nav-settings", group: "Navigate", label: "Settings", action: () => navigate("/settings") },
      { id: "theme-light", group: "Theme", label: `Switch theme to Light${theme === "light" ? " (active)" : ""}`, action: () => setTheme("light") },
      { id: "theme-dark", group: "Theme", label: `Switch theme to Dark${theme === "dark" ? " (active)" : ""}`, action: () => setTheme("dark") },
      { id: "theme-system", group: "Theme", label: `Use System theme${theme === "system" ? " (active)" : ""}`, action: () => setTheme("system") },
    ],
    [navigate, setTheme, theme]
  );

  // Focus input & load connected repos once on open
  useEffect(() => {
    const id = setTimeout(() => inputRef.current?.focus(), 20);
    let active = true;
    api
      .get("/repos")
      .then(({ data }) => {
        if (active && Array.isArray(data)) setRepos(data);
      })
      .catch(() => {});
    return () => {
      active = false;
      clearTimeout(id);
    };
  }, []);

  // Debounced search against /analysis/search
  useEffect(() => {
    if (query.trim().length < 2) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/analysis/search?q=${encodeURIComponent(query.trim())}`);
        if (!cancelled) {
          setResults(data || { scans: [], findings: [], files: [] });
          setSelectedIndex(0);
        }
      } catch {
        if (!cancelled) setResults({ scans: [], findings: [], files: [] });
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 260);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  const isCommandMode = query.trim().length < 2;

  const matchingRepos = useMemo(() => {
    if (isCommandMode) return [];
    const q = query.trim().toLowerCase();
    return repos
      .filter(
        (r) =>
          r.name?.toLowerCase().includes(q) ||
          r.full_name?.toLowerCase().includes(q) ||
          r.language?.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [repos, query, isCommandMode]);

  const sections = useMemo(
    () => [
      { key: "repos", label: "Repositories", count: matchingRepos.length },
      { key: "scans", label: "Scans", count: results.scans.length },
      { key: "files", label: "Files", count: results.files.length },
      { key: "findings", label: "Findings", count: results.findings.length },
    ],
    [matchingRepos.length, results]
  );

  const visibleSections = useMemo(
    () => sections.filter((s) => s.count > 0),
    [sections]
  );

  const currentTab =
    activeSection === "all" || visibleSections.some((s) => s.key === activeSection)
      ? activeSection
      : "all";

  const filteredCommands = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return quickCommands;
    return quickCommands.filter(
      (c) => c.label.toLowerCase().includes(q) || c.group.toLowerCase().includes(q)
    );
  }, [query, quickCommands]);

  // Build flat keyboard-navigable entries
  const flatItems = useMemo(() => {
    if (isCommandMode) {
      return filteredCommands.map((cmd) => ({ type: "command", data: cmd }));
    }
    const items = [];
    if (currentTab === "all" || currentTab === "repos") {
      matchingRepos.forEach((r) => items.push({ type: "repo", data: r }));
    }
    if (currentTab === "all" || currentTab === "scans") {
      results.scans.forEach((s) => items.push({ type: "scan", data: s }));
    }
    if (currentTab === "all" || currentTab === "files") {
      results.files.forEach((f) => items.push({ type: "file", data: f }));
    }
    if (currentTab === "all" || currentTab === "findings") {
      results.findings.forEach((f) => items.push({ type: "finding", data: f }));
    }
    return items;
  }, [isCommandMode, filteredCommands, currentTab, matchingRepos, results]);

  const executeEntry = useCallback(
    (entry) => {
      if (!entry) return;
      if (entry.type === "command") {
        entry.data.action();
        onClose();
        return;
      }
      if (entry.type === "repo") {
        const owner = entry.data.owner?.login;
        if (owner) navigate(`/repositories/${owner}/${entry.data.name}`);
        else navigate("/repositories");
        onClose();
        return;
      }
      if (entry.type === "scan") {
        navigate(`/scan/${entry.data.id}`);
        onClose();
        return;
      }
      if (entry.type === "file") {
        const fullName = entry.data.repository?.fullName;
        if (fullName && fullName.includes("/") && !fullName.startsWith("local/") && entry.data.path) {
          const [owner, repo] = fullName.split("/");
          navigate(`/explorer?${new URLSearchParams({ owner, repo, file: entry.data.path }).toString()}`);
        } else {
          navigate(`/scan/${entry.data.scanId}?tab=files`);
        }
        onClose();
        return;
      }
      if (entry.type === "finding") {
        const fullName = entry.data.repository?.fullName;
        if (fullName && fullName.includes("/") && !fullName.startsWith("local/") && entry.data.file) {
          const [owner, repo] = fullName.split("/");
          navigate(`/explorer?${new URLSearchParams({ owner, repo, file: entry.data.file }).toString()}`);
        } else {
          navigate(`/scan/${entry.data.scanId}?tab=security`);
        }
        onClose();
      }
    },
    [navigate, onClose]
  );

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => (flatItems.length ? (prev + 1) % flatItems.length : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) =>
          flatItems.length ? (prev - 1 + flatItems.length) % flatItems.length : 0
        );
      } else if (e.key === "Enter" && flatItems[selectedIndex]) {
        e.preventDefault();
        executeEntry(flatItems[selectedIndex]);
      }
    },
    [onClose, flatItems, selectedIndex, executeEntry]
  );

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  const handleQueryChange = (e) => {
    const val = e.target.value;
    setQuery(val);
    setSelectedIndex(0);
    if (val.trim().length < 2) {
      setResults({ scans: [], findings: [], files: [] });
      setLoading(false);
    }
  };

  const totalResults =
    matchingRepos.length +
    results.scans.length +
    results.findings.length +
    results.files.length;
  const hasResults = totalResults > 0;

  const SEVERITY_COLORS = {
    CRITICAL: "var(--danger)",
    HIGH: "var(--severity-high)",
    MEDIUM: "var(--warning)",
    LOW: "var(--success)",
  };

  // Precompute global index offsets per rendered item
  let runningIdx = 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command palette and global search"
      onClick={onClose}
      className="fixed inset-0 flex items-start justify-center pt-16 sm:pt-20 px-4 bg-[var(--backdrop)] backdrop-blur-[3px]"
      style={{ zIndex: "var(--z-command)" }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="modal-enter w-full max-w-[660px] max-h-[74vh] bg-[var(--surface-1)] border border-[var(--border-default)] rounded-[var(--radius-xl)] flex flex-col overflow-hidden"
        style={{ boxShadow: "var(--shadow-overlay)" }}
      >
        {/* Search Input */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-[var(--border-default)]">
          <svg
            className="w-4 h-4 text-[var(--text-tertiary)] shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
            />
          </svg>
          <input
            ref={inputRef}
            value={query}
            onChange={handleQueryChange}
            placeholder="Search repositories, scans, files, findings, or type a command..."
            className="flex-1 bg-transparent border-none outline-none text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)]"
          />
          {loading && (
            <span className="font-mono text-[10px] text-[var(--accent)] tracking-wider uppercase">
              Searching
            </span>
          )}
          <kbd className="font-mono text-[10px] text-[var(--text-tertiary)] bg-[var(--surface-elevated)] border border-[var(--border-default)] px-1.5 py-0.5 rounded-[var(--radius-xs)]">
            ESC
          </kbd>
        </div>

        {/* Category Tabs */}
        {!isCommandMode && hasResults && (
          <div className="flex items-center gap-1 px-4 py-2 border-b border-[var(--border-subtle)] bg-[var(--surface-2)] overflow-x-auto">
            <button
              type="button"
              onClick={() => {
                setActiveSection("all");
                setSelectedIndex(0);
              }}
              className={`font-mono text-[11px] px-2.5 py-1 rounded-[var(--radius-sm)] cursor-pointer transition-colors whitespace-nowrap ${
                currentTab === "all"
                  ? "bg-[var(--signal)] text-[var(--signal-ink)] font-bold"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              All ({totalResults})
            </button>
            {visibleSections.map((s) => (
              <button
                key={s.key}
                type="button"
                onClick={() => {
                  setActiveSection(s.key);
                  setSelectedIndex(0);
                }}
                className={`font-mono text-[11px] px-2.5 py-1 rounded-[var(--radius-sm)] cursor-pointer transition-colors whitespace-nowrap ${
                  currentTab === s.key
                    ? "bg-[var(--signal)] text-[var(--signal-ink)] font-bold"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {s.label} ({s.count})
              </button>
            ))}
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto custom-scrollbar py-2">
          {isCommandMode ? (
            <div className="px-2">
              <div className="px-2.5 py-1 text-[11px] font-medium text-[var(--text-tertiary)]">
                Quick Commands — or type 2+ characters to search across RepoLens
              </div>
              {filteredCommands.map((cmd, idx) => {
                const isSelected = idx === selectedIndex;
                return (
                  <button
                    key={cmd.id}
                    type="button"
                    onMouseEnter={() => setSelectedIndex(idx)}
                    onClick={() => executeEntry({ type: "command", data: cmd })}
                    className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-[var(--radius-md)] text-left text-[13px] cursor-pointer transition-colors ${
                      isSelected
                        ? "bg-[var(--surface-elevated)] text-[var(--text-primary)]"
                        : "text-[var(--text-secondary)] hover:bg-[var(--surface-elevated)]"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded-[var(--radius-xs)] bg-[var(--bg-muted)] text-[var(--text-tertiary)]">
                        {cmd.group}
                      </span>
                      <span className="truncate font-medium text-[var(--text-primary)]">
                        {cmd.label}
                      </span>
                    </div>
                    {cmd.shortcut && (
                      <kbd className="font-mono text-[10px] text-[var(--text-tertiary)] bg-[var(--surface-2)] border border-[var(--border-default)] px-1.5 py-0.5 rounded-[var(--radius-xs)]">
                        {cmd.shortcut}
                      </kbd>
                    )}
                  </button>
                );
              })}
            </div>
          ) : !hasResults && !loading ? (
            <div className="py-12 px-6 text-center">
              <p className="text-xs font-medium text-[var(--text-secondary)] m-0">
                No results for &ldquo;{query}&rdquo;
              </p>
              <p className="text-xs text-[var(--text-tertiary)] mt-1 mb-0">
                Try another repository name, file path, or security finding.
              </p>
            </div>
          ) : (
            <div className="px-2 space-y-3">
              {/* Repositories */}
              {(currentTab === "all" || currentTab === "repos") && matchingRepos.length > 0 && (
                <div>
                  <div className="px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
                    Repositories
                  </div>
                  {matchingRepos.map((r) => {
                    const idx = runningIdx++;
                    return (
                      <button
                        key={`repo-${r.id}`}
                        type="button"
                        onMouseEnter={() => setSelectedIndex(idx)}
                        onClick={() => executeEntry({ type: "repo", data: r })}
                        className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-[var(--radius-md)] text-left cursor-pointer transition-colors ${
                          idx === selectedIndex
                            ? "bg-[var(--surface-elevated)]"
                            : "hover:bg-[var(--surface-elevated)]"
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="font-mono text-xs font-semibold text-[var(--text-primary)] truncate">
                            {r.full_name}
                          </div>
                          <div className="text-[11px] text-[var(--text-tertiary)] truncate">
                            {r.description || `${r.private ? "Private" : "Public"} repository`}
                          </div>
                        </div>
                        {r.language && (
                          <span className="font-mono text-[11px] text-[var(--text-secondary)] shrink-0">
                            {r.language}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Historical Scans */}
              {(currentTab === "all" || currentTab === "scans") && results.scans.length > 0 && (
                <div>
                  <div className="px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
                    Historical Scans
                  </div>
                  {results.scans.map((s) => {
                    const idx = runningIdx++;
                    return (
                      <button
                        key={`scan-${s.id}`}
                        type="button"
                        onMouseEnter={() => setSelectedIndex(idx)}
                        onClick={() => executeEntry({ type: "scan", data: s })}
                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-[var(--radius-md)] text-left cursor-pointer transition-colors ${
                          idx === selectedIndex
                            ? "bg-[var(--surface-elevated)]"
                            : "hover:bg-[var(--surface-elevated)]"
                        }`}
                      >
                        <div className="flex-1 min-w-0">
                          <div className="font-mono text-xs font-semibold text-[var(--text-primary)] truncate">
                            {s.repository?.fullName || "Unknown"}
                          </div>
                          <div className="text-[11px] text-[var(--text-tertiary)] mt-0.5">
                            {s.createdAt ? new Date(s.createdAt).toLocaleDateString() : "—"} · {s.status} · Scan {s.id.substring(0, 8)}
                          </div>
                        </div>
                        {s.healthScore?.overall != null && (
                          <span
                            className="font-mono text-sm font-bold"
                            style={{
                              color:
                                s.healthScore.overall >= 80
                                  ? "var(--success)"
                                  : s.healthScore.overall >= 60
                                  ? "var(--warning)"
                                  : "var(--danger)",
                            }}
                          >
                            {Math.round(s.healthScore.overall)}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Files */}
              {(currentTab === "all" || currentTab === "files") && results.files.length > 0 && (
                <div>
                  <div className="px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
                    Files
                  </div>
                  {results.files.map((f) => {
                    const idx = runningIdx++;
                    return (
                      <button
                        key={`file-${f.id}`}
                        type="button"
                        onMouseEnter={() => setSelectedIndex(idx)}
                        onClick={() => executeEntry({ type: "file", data: f })}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-[var(--radius-md)] text-left cursor-pointer transition-colors ${
                          idx === selectedIndex
                            ? "bg-[var(--surface-elevated)]"
                            : "hover:bg-[var(--surface-elevated)]"
                        }`}
                      >
                        <div className="flex-1 min-w-0">
                          <div className="font-mono text-xs text-[var(--text-primary)] truncate">
                            {f.path}
                          </div>
                          <div className="text-[11px] text-[var(--text-tertiary)] mt-0.5">
                            {f.repository?.fullName || f.repository?.name} · {f.metrics?.linesOfCode || 0} LOC · {f.classification?.type || f.extension}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Security Findings */}
              {(currentTab === "all" || currentTab === "findings") && results.findings.length > 0 && (
                <div>
                  <div className="px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
                    Security Findings
                  </div>
                  {results.findings.map((f) => {
                    const idx = runningIdx++;
                    const sev = f.severity?.toUpperCase();
                    const col = SEVERITY_COLORS[sev] || "var(--text-primary)";
                    return (
                      <button
                        key={`finding-${f.id}`}
                        type="button"
                        onMouseEnter={() => setSelectedIndex(idx)}
                        onClick={() => executeEntry({ type: "finding", data: f })}
                        className={`w-full flex flex-col gap-1 px-3 py-2 rounded-[var(--radius-md)] text-left cursor-pointer transition-colors ${
                          idx === selectedIndex
                            ? "bg-[var(--surface-elevated)]"
                            : "hover:bg-[var(--surface-elevated)]"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className="font-mono text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded-[var(--radius-xs)] border"
                            style={{ color: col, borderColor: col }}
                          >
                            {sev}
                          </span>
                          <span className="font-mono text-xs font-semibold text-[var(--text-primary)] truncate">
                            {f.type}
                          </span>
                        </div>
                        <div className="text-xs text-[var(--text-secondary)] truncate">
                          {f.description}
                        </div>
                        <div className="font-mono text-[11px] text-[var(--text-tertiary)]">
                          {f.repository?.fullName || f.repository?.name} · {f.file}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2 border-t border-[var(--border-subtle)] bg-[var(--surface-2)] flex items-center justify-between text-[11px] text-[var(--text-tertiary)]">
          <span>↑↓ Navigate · ↵ Open · Esc Close</span>
          {!isCommandMode && hasResults && (
            <span className="font-mono">
              {totalResults} result{totalResults !== 1 ? "s" : ""}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
