import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import DashboardLayout from "../Components/common/DashboardLayout.jsx";
import api from "../services/api.js";
import { highlightLine } from "../utils/highlightCode.jsx";
import {
  PageHeader,
  Tabs,
  Badge,
  Button,
  Input,
  SearchInput,
  EmptyState,
  ErrorState,
} from "../Components/ui/index.js";

const RISK_TONE = {
  LOW: "success",
  MEDIUM: "warning",
  HIGH: "warning",
  CRITICAL: "danger",
};

function FileTreeNode({ item, owner, repo, selectedPath, onSelectFile, depth = 0 }) {
  const [open, setOpen] = useState(false);
  const [children, setChildren] = useState([]);
  const [loadingChildren, setLoadingChildren] = useState(false);
  const isDir = item.type === "dir";
  const isSelected = !isDir && selectedPath === item.path;

  const toggle = async () => {
    if (!isDir) {
      onSelectFile(item.path, item.name);
      return;
    }
    if (!open && children.length === 0) {
      setLoadingChildren(true);
      try {
        const { data } = await api.get(
          `/repos/${owner}/${repo}/files?path=${encodeURIComponent(item.path)}`
        );
        setChildren(data.files || []);
      } catch {
        // ignore lazy load errors cleanly
      } finally {
        setLoadingChildren(false);
      }
    }
    setOpen((o) => !o);
  };

  return (
    <div>
      <button
        type="button"
        onClick={toggle}
        style={{ paddingLeft: `${8 + depth * 14}px` }}
        className={`w-full flex items-center gap-1.5 py-1.5 pr-2 rounded-[var(--radius-xs)] text-left font-mono text-xs cursor-pointer transition-colors ${isSelected
          ? "bg-[var(--accent-subtle)] text-[var(--accent)] font-medium"
          : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-elevated)]"
          }`}
      >
        {isDir ? (
          <svg
            className={`w-3 h-3 shrink-0 text-[var(--text-tertiary)] transition-transform ${open ? "rotate-90" : ""
              }`}
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
          </svg>
        ) : (
          <span className="w-3 shrink-0" />
        )}

        {isDir ? (
          <svg
            className="w-3.5 h-3.5 shrink-0 text-[var(--accent)]"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M2.25 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75m-8.69-6.44l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 01-1.06-.44z"
            />
          </svg>
        ) : (
          <svg
            className="w-3.5 h-3.5 shrink-0 text-[var(--text-tertiary)]"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
            />
          </svg>
        )}

        <span className="truncate flex-1">{item.name}</span>
        {loadingChildren && (
          <span className="text-[10px] text-[var(--text-tertiary)]">...</span>
        )}
      </button>

      {open &&
        children.map((child) => (
          <FileTreeNode
            key={child.path}
            item={child}
            owner={owner}
            repo={repo}
            selectedPath={selectedPath}
            onSelectFile={onSelectFile}
            depth={depth + 1}
          />
        ))}
    </div>
  );
}

export default function CodeExplorer() {
  const [searchParams] = useSearchParams();
  const qpOwner = searchParams.get("owner");
  const qpRepo = searchParams.get("repo");
  const qpFile = searchParams.get("file");
  const qpLine = searchParams.get("line");
  const hasDeepLink = Boolean(qpOwner && qpRepo && qpFile);

  // Input mode
  const [inputMode, setInputMode] = useState("repo"); // "repo" | "manual"

  // Repo picker state
  const [repos, setRepos] = useState([]);
  const [repoSearch, setRepoSearch] = useState("");
  const [reposLoading, setReposLoading] = useState(false);
  const [selectedRepo, setSelectedRepo] = useState(() =>
    qpOwner && qpRepo ? { owner: qpOwner, name: qpRepo } : null
  );
  const [rootFiles, setRootFiles] = useState([]);
  const [rootLoading, setRootLoading] = useState(false);
  const [selectedRepoFile, setSelectedRepoFile] = useState(() =>
    qpFile ? { path: qpFile, name: qpFile.split("/").pop() || qpFile } : null
  );

  // Manual mode state
  const [manualMode, setManualMode] = useState("paste"); // "paste" | "upload"
  const [filename, setFilename] = useState("");
  const [manualContent, setManualContent] = useState("");
  const fileInputRef = useRef(null);

  // Viewer & Analysis state
  const [viewerContent, setViewerContent] = useState("");
  const [activeLine, setActiveLine] = useState(() =>
    qpLine && !Number.isNaN(Number(qpLine)) ? Number(qpLine) : null
  );
  const [loading, setLoading] = useState(hasDeepLink);
  const [error, setError] = useState("");
  const [tokenExpired, setTokenExpired] = useState(false);
  const [result, setResult] = useState(null);
  const [resultTab, setResultTab] = useState(hasDeepLink ? "security" : "overview");
  const [mobilePane, setMobilePane] = useState(hasDeepLink ? "code" : "explorer"); // "explorer" | "code" | "insights"

  const lineRefs = useRef({});

  // Auto-load deep-linked repo file and scroll to target line
  const deepLinkKey = hasDeepLink ? `${qpOwner}/${qpRepo}:${qpFile}:${qpLine || ""}` : "";
  useEffect(() => {
    if (!hasDeepLink) return;
    let active = true;
    const targetLine = qpLine && !Number.isNaN(Number(qpLine)) ? Number(qpLine) : null;

    Promise.all([
      api.get(`/repos/${qpOwner}/${qpRepo}/files`).catch(() => null),
      api.post("/analysis/explore-repo", {
        owner: qpOwner,
        repoName: qpRepo,
        filePath: qpFile,
      }),
    ])
      .then(([treeRes, exploreRes]) => {
        if (!active) return;
        if (treeRes?.data?.files) {
          const all = treeRes.data.files;
          const topLevel = all.filter((f) => !f.path.includes("/"));
          const list = (topLevel.length > 0 ? topLevel : all).sort((a, b) =>
            a.type !== b.type ? (a.type === "dir" ? -1 : 1) : a.name.localeCompare(b.name)
          );
          setRootFiles(list);
        }
        setResult(exploreRes.data.explanation);
        setViewerContent(exploreRes.data.content || "");
        if (targetLine) {
          setActiveLine(targetLine);
          setTimeout(() => {
            const el = lineRefs.current[targetLine];
            if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
          }, 120);
        }
      })
      .catch((err) => {
        if (!active) return;
        if (err?.response?.data?.code === "GITHUB_TOKEN_EXPIRED") {
          setTokenExpired(true);
          setError("Your GitHub connection has expired.");
        } else {
          setError(err?.response?.data?.message || "Failed to inspect target file.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [deepLinkKey, hasDeepLink, qpOwner, qpRepo, qpFile, qpLine]);

  // Load repositories on mount when in repo mode
  useEffect(() => {
    if (inputMode !== "repo" || repos.length > 0) return;
    let active = true;
    Promise.resolve()
      .then(() => {
        if (active) setReposLoading(true);
        return api.get("/repos");
      })
      .then(({ data }) => {
        if (active) setRepos(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (!active) return;
        if (err?.response?.data?.code === "GITHUB_TOKEN_EXPIRED") {
          setTokenExpired(true);
          setError("Your GitHub connection has expired.");
        }
      })
      .finally(() => {
        if (active) setReposLoading(false);
      });
    return () => {
      active = false;
    };
  }, [inputMode, repos.length]);

  const handleSelectRepo = useCallback(async (repoObj) => {
    const nextRepo = { owner: repoObj.owner?.login, name: repoObj.name };
    setSelectedRepo(nextRepo);
    setRootFiles([]);
    setSelectedRepoFile(null);
    setResult(null);
    setViewerContent("");
    setActiveLine(null);
    setError("");
    setRootLoading(true);
    try {
      const { data } = await api.get(`/repos/${nextRepo.owner}/${nextRepo.name}/files`);
      const all = data.files || [];
      // Show top-level entries cleanly when recursive tree is returned
      const topLevel = all.filter((f) => !f.path.includes("/"));
      const list = topLevel.length > 0 ? topLevel : all;
      list.sort((a, b) => {
        if (a.type !== b.type) return a.type === "dir" ? -1 : 1;
        return a.name.localeCompare(b.name);
      });
      setRootFiles(list);
    } catch (err) {
      if (err?.response?.data?.code === "GITHUB_TOKEN_EXPIRED") {
        setTokenExpired(true);
        setError("Your GitHub connection has expired.");
      } else {
        setError(err?.response?.data?.message || "Failed to load repository files.");
      }
    } finally {
      setRootLoading(false);
    }
  }, []);

  const handleSelectRepoFile = useCallback((path, name) => {
    setSelectedRepoFile({ path, name });
    setResult(null);
    setViewerContent("");
    setActiveLine(null);
    setError("");
  }, []);

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFilename(file.name);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = String(ev.target?.result || "");
      setManualContent(text);
      setViewerContent(text);
    };
    reader.readAsText(file);
  };

  const canRun =
    inputMode === "repo"
      ? Boolean(selectedRepo && selectedRepoFile)
      : Boolean(filename.trim() && manualContent.trim());

  const handleExplore = async () => {
    if (!canRun) return;
    setLoading(true);
    setError("");
    setTokenExpired(false);
    setResult(null);
    setActiveLine(null);
    setResultTab("security");

    try {
      if (inputMode === "repo") {
        const { data } = await api.post("/analysis/explore-repo", {
          owner: selectedRepo.owner,
          repoName: selectedRepo.name,
          filePath: selectedRepoFile.path,
        });
        setResult(data.explanation);
        setViewerContent(data.content || "");
        setMobilePane("insights");
      } else {
        setViewerContent(manualContent);
        const { data } = await api.post("/analysis/explore", {
          filename: filename.trim(),
          content: manualContent,
        });
        setResult(data.explanation);
        setMobilePane("insights");
      }
    } catch (err) {
      if (err?.response?.data?.code === "GITHUB_TOKEN_EXPIRED") {
        setTokenExpired(true);
        setError("Your GitHub connection has expired.");
      } else {
        setError(err?.response?.data?.message || "Exploration failed.");
      }
    } finally {
      setLoading(false);
    }
  };

  const jumpToLine = useCallback((lineNumber) => {
    if (!lineNumber) return;
    const num = Number(lineNumber);
    if (Number.isNaN(num)) return;
    setActiveLine(num);
    setMobilePane("code");
    setTimeout(() => {
      const el = lineRefs.current[num];
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 50);
  }, []);

  const filteredRepos = useMemo(() => {
    const q = repoSearch.trim().toLowerCase();
    if (!q) return repos;
    return repos.filter(
      (r) =>
        r.name?.toLowerCase().includes(q) || r.full_name?.toLowerCase().includes(q)
    );
  }, [repos, repoSearch]);

  const codeSource = inputMode === "manual" ? manualContent || viewerContent : viewerContent;
  const codeLines = useMemo(() => (codeSource ? codeSource.split("\n") : []), [codeSource]);

  // Map line numbers to findings / notable annotations for gutter badges
  const lineAnnotations = useMemo(() => {
    const map = new Map();
    (result?.notableLines || []).forEach((nl) => {
      if (nl.number != null) {
        map.set(Number(nl.number), {
          security: Boolean(nl.securityFlag),
          improvement: Boolean(nl.improvement),
        });
      }
    });
    (result?.securityReport?.vulnerabilities || []).forEach((v) => {
      (v.lineNumbers || []).forEach((ln) => {
        const prev = map.get(Number(ln)) || {};
        map.set(Number(ln), { ...prev, security: true });
      });
    });
    return map;
  }, [result]);

  const displayName =
    inputMode === "repo"
      ? selectedRepoFile?.path || "No file selected"
      : filename || "No file selected";

  const risk = result?.securityReport?.overallRisk || "LOW";
  const vulnCount = result?.securityReport?.vulnerabilities?.length || 0;
  const fnCount = result?.functions?.length || 0;
  const notableCount = result?.notableLines?.length || 0;

  const resultTabs = [
    { id: "overview", label: "Overview" },
    { id: "functions", label: "Functions", count: fnCount || undefined },
    { id: "lines", label: "Notable", count: notableCount || undefined },
    { id: "security", label: "Security", count: vulnCount || undefined },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-4 page-enter">
        <PageHeader
          eyebrow="Code Explorer"
          title="File & Security Inspector"
          description="Browse a repository file or paste source code for line-by-line AI explanations and vulnerability navigation."
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <Tabs
                variant="pills"
                activeId={inputMode}
                onChange={(m) => {
                  setInputMode(m);
                  setResult(null);
                  setError("");
                  setActiveLine(null);
                }}
                items={[
                  { id: "repo", label: "Repository" },
                  { id: "manual", label: "Manual Input" },
                ]}
              />
              <Button
                variant="primary"
                size="md"
                loading={loading}
                disabled={!canRun}
                onClick={handleExplore}
              >
                {loading ? "Analyzing..." : "Analyze File"}
              </Button>
            </div>
          }
        />

        {error && (
          <ErrorState
            title="Code Explorer Error"
            message={error}
            action={
              tokenExpired ? (
                <a
                  href={`${import.meta.env.VITE_API_URL || "http://localhost:3000"}/auth/github`}
                  style={{ textDecoration: "none" }}
                >
                  <Button variant="primary" size="sm">
                    Reconnect GitHub
                  </Button>
                </a>
              ) : null
            }
          />
        )}

        {/* Mobile Pane Switcher (< lg) */}
        <div className="lg:hidden">
          <Tabs
            variant="pills"
            activeId={mobilePane}
            onChange={setMobilePane}
            items={[
              { id: "explorer", label: "Explorer" },
              { id: "code", label: "Code", count: codeLines.length || undefined },
              { id: "insights", label: "Findings", count: vulnCount || undefined },
            ]}
          />
        </div>

        {/* 3-Pane IDE Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-[270px_minmax(0,1fr)_360px] gap-3 min-h-[520px] lg:h-[calc(100vh-200px)]">
          {/* ── LEFT PANE: File Explorer / Input ── */}
          <div className={`${mobilePane === "explorer" ? "flex" : "hidden lg:flex"} flex-col border border-[var(--border-default)] rounded-[var(--radius-lg)] bg-[var(--surface-1)] overflow-hidden min-h-[420px] lg:min-h-[280px]`}>
            <div className="px-3 py-2.5 border-b border-[var(--border-subtle)] bg-[var(--surface-2)] flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--text-primary)]">
                {inputMode === "repo" ? "Explorer" : "Manual Source"}
              </span>
              {selectedRepo && inputMode === "repo" && (
                <span className="font-mono text-[11px] text-[var(--text-tertiary)] truncate max-w-[140px]">
                  {selectedRepo.name}
                </span>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-2.5 space-y-3 custom-scrollbar">
              {inputMode === "repo" ? (
                <>
                  <div className="space-y-1.5">
                    <SearchInput
                      size="sm"
                      value={repoSearch}
                      onChange={(e) => setRepoSearch(e.target.value)}
                      onClear={() => setRepoSearch("")}
                      placeholder="Filter repositories..."
                    />
                    <div className="max-h-36 overflow-y-auto border border-[var(--border-subtle)] rounded-[var(--radius-sm)] bg-[var(--surface-2)] divide-y divide-[var(--border-subtle)] custom-scrollbar">
                      {reposLoading ? (
                        <div className="p-3 text-xs text-[var(--text-tertiary)] text-center">
                          Loading repositories...
                        </div>
                      ) : filteredRepos.length === 0 ? (
                        <div className="p-3 text-xs text-[var(--text-tertiary)] text-center">
                          No repositories available
                        </div>
                      ) : (
                        filteredRepos.map((r) => {
                          const isSelected =
                            selectedRepo?.name === r.name &&
                            selectedRepo?.owner === r.owner?.login;
                          return (
                            <button
                              key={r.id}
                              type="button"
                              onClick={() => handleSelectRepo(r)}
                              className={`w-full px-2.5 py-1.5 text-left font-mono text-xs truncate cursor-pointer transition-colors ${isSelected
                                ? "bg-[var(--accent-subtle)] text-[var(--accent)] font-medium"
                                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-elevated)]"
                                }`}
                            >
                              {r.full_name}
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>

                  {selectedRepo && (
                    <div className="space-y-1">
                      <div className="text-[11px] font-medium text-[var(--text-tertiary)] px-1">
                        Files
                      </div>
                      <div className="border border-[var(--border-subtle)] rounded-[var(--radius-sm)] bg-[var(--surface-2)] py-1 max-h-[340px] overflow-y-auto custom-scrollbar">
                        {rootLoading ? (
                          <div className="p-3 text-xs text-[var(--text-tertiary)] text-center">
                            Loading file tree...
                          </div>
                        ) : rootFiles.length === 0 ? (
                          <div className="p-3 text-xs text-[var(--text-tertiary)] text-center">
                            Empty repository
                          </div>
                        ) : (
                          rootFiles.map((item) => (
                            <FileTreeNode
                              key={item.path}
                              item={item}
                              owner={selectedRepo.owner}
                              repo={selectedRepo.name}
                              selectedPath={selectedRepoFile?.path}
                              onSelectFile={handleSelectRepoFile}
                            />
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="space-y-3">
                  <Tabs
                    variant="pills"
                    activeId={manualMode}
                    onChange={setManualMode}
                    items={[
                      { id: "paste", label: "Paste" },
                      { id: "upload", label: "Upload" },
                    ]}
                  />
                  <Input
                    size="sm"
                    label="Filename"
                    value={filename}
                    onChange={(e) => setFilename(e.target.value)}
                    placeholder="e.g. server.js"
                  />
                  {manualMode === "paste" ? (
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-medium text-[var(--text-secondary)]">
                        Source Code
                      </label>
                      <textarea
                        value={manualContent}
                        onChange={(e) => {
                          setManualContent(e.target.value);
                          setViewerContent(e.target.value);
                        }}
                        placeholder="Paste code to inspect..."
                        rows={12}
                        className="w-full p-2.5 rounded-[var(--radius-sm)] bg-[var(--surface-2)] border border-[var(--border-default)] focus:border-[var(--border-focus)] font-mono text-xs text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] outline-none resize-y"
                      />
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full h-32 rounded-[var(--radius-md)] border border-dashed border-[var(--border-strong)] bg-[var(--surface-2)] hover:bg-[var(--surface-elevated)] flex flex-col items-center justify-center gap-1.5 text-xs text-[var(--text-secondary)] cursor-pointer transition-colors"
                    >
                      <span>{filename ? `Loaded: ${filename}` : "Click to choose a file"}</span>
                      <input
                        ref={fileInputRef}
                        type="file"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* ── CENTER PANE: Code Viewer ── */}
          <div className={`${mobilePane === "code" ? "flex" : "hidden lg:flex"} flex-col border border-[var(--border-default)] rounded-[var(--radius-lg)] bg-[var(--surface-1)] overflow-hidden min-h-[420px] lg:min-h-[340px]`}>
            <div className="px-3.5 py-2 border-b border-[var(--border-subtle)] bg-[var(--surface-2)] flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-mono text-xs font-medium text-[var(--text-primary)] truncate">
                  {displayName}
                </span>
                {activeLine && (
                  <Badge tone="accent" mono size="sm">
                    Line {activeLine}
                  </Badge>
                )}
              </div>

              {codeLines.length > 0 && (
                <div className="flex items-center gap-3 font-mono text-[11px] text-[var(--text-tertiary)]">
                  <span>{codeLines.length} lines</span>
                  <span>{(new Blob([codeSource]).size / 1024).toFixed(1)} KB</span>
                  {result && <span>{fnCount} functions</span>}
                </div>
              )}
            </div>

            <div className="flex-1 overflow-auto custom-scrollbar bg-[var(--surface-1)]">
              {loading ? (
                <div className="h-full flex flex-col items-center justify-center gap-3 p-8">
                  <div className="w-7 h-7 rounded-full border-2 border-[var(--border-default)] border-t-[var(--accent)] animate-spin" />
                  <span className="font-mono text-xs text-[var(--text-secondary)]">
                    Fetching and analyzing {displayName}...
                  </span>
                </div>
              ) : codeLines.length === 0 ? (
                <div className="h-full flex items-center justify-center p-8">
                  <EmptyState
                    title={
                      selectedRepoFile
                        ? `Ready to inspect ${selectedRepoFile.name}`
                        : "No file loaded"
                    }
                    description={
                      selectedRepoFile
                        ? "Click Analyze File to load source code, metrics, and security findings."
                        : "Select a file from the explorer or switch to Manual Input."
                    }
                    action={
                      canRun ? (
                        <Button variant="primary" size="sm" onClick={handleExplore}>
                          Analyze File
                        </Button>
                      ) : null
                    }
                  />
                </div>
              ) : (
                <div className="py-2 font-mono text-xs leading-6">
                  {codeLines.map((line, idx) => {
                    const lineNum = idx + 1;
                    const ann = lineAnnotations.get(lineNum);
                    const isActive = activeLine === lineNum;
                    return (
                      <div
                        key={lineNum}
                        ref={(el) => {
                          lineRefs.current[lineNum] = el;
                        }}
                        onClick={() => setActiveLine(lineNum)}
                        className={`flex items-start px-3 cursor-pointer transition-colors border-l-2 ${isActive
                          ? "bg-[var(--accent-subtle)] border-[var(--signal)]"
                          : ann?.security
                            ? "bg-[var(--danger-bg)] border-[var(--danger)]"
                            : "border-transparent hover:bg-[var(--surface-2)]"
                          }`}
                      >
                        <span
                          className={`w-11 shrink-0 select-none text-right pr-3 ${isActive
                            ? "text-[var(--accent)] font-semibold"
                            : ann?.security
                              ? "text-[var(--danger)] font-semibold"
                              : "text-[var(--text-tertiary)]"
                            }`}
                        >
                          {lineNum}
                        </span>
                        <pre className="m-0 flex-1 whitespace-pre-wrap break-all font-mono text-xs">
                          {highlightLine(line)}
                        </pre>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* ── RIGHT PANE: Analysis & Security Findings ── */}
          <div className={`${mobilePane === "insights" ? "flex" : "hidden lg:flex"} flex-col border border-[var(--border-default)] rounded-[var(--radius-lg)] bg-[var(--surface-1)] overflow-hidden min-h-[420px] lg:min-h-[340px]`}>
            <div className="px-3.5 py-2 border-b border-[var(--border-subtle)] bg-[var(--surface-2)] flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--text-primary)]">
                Analysis &amp; Findings
              </span>
              {result && (
                <Badge tone={RISK_TONE[risk] || "neutral"} mono size="sm">
                  Risk: {risk}
                </Badge>
              )}
            </div>

            {!result && !loading ? (
              <div className="flex-1 flex items-center justify-center p-6">
                <EmptyState
                  title="No analysis results"
                  description="Run Analyze File to view AI explanations, function breakdowns, and clickable security findings."
                />
              </div>
            ) : loading ? (
              <div className="p-4 space-y-3">
                <div className="skeleton h-16 w-full" />
                <div className="skeleton h-24 w-full" />
                <div className="skeleton h-24 w-full" />
              </div>
            ) : (
              <>
                <div className="px-2 pt-1 bg-[var(--surface-2)]">
                  <Tabs items={resultTabs} activeId={resultTab} onChange={setResultTab} />
                </div>

                <div className="flex-1 overflow-y-auto p-3.5 space-y-3 custom-scrollbar">
                  {resultTab === "overview" && (
                    <>
                      <div className="p-3 rounded-[var(--radius-md)] border border-[var(--accent-muted)] bg-[var(--accent-subtle)] space-y-1">
                        <div className="text-[11px] font-mono uppercase text-[var(--accent)] font-semibold">
                          Purpose
                        </div>
                        <p className="text-xs text-[var(--text-primary)] leading-relaxed m-0">
                          {result.purpose}
                        </p>
                      </div>

                      {result.architecture && (
                        <div className="p-3 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-2)] space-y-1">
                          <div className="text-[11px] font-mono uppercase text-[var(--info)] font-semibold">
                            Architecture
                          </div>
                          <p className="text-xs text-[var(--text-secondary)] leading-relaxed m-0">
                            {result.architecture}
                          </p>
                        </div>
                      )}

                      {result.improvements?.length > 0 && (
                        <div className="space-y-2">
                          <div className="text-[11px] font-mono uppercase text-[var(--text-tertiary)]">
                            Suggested Improvements
                          </div>
                          {result.improvements.map((imp, idx) => {
                            const isObj = imp && typeof imp === "object";
                            return (
                              <div
                                key={idx}
                                className="p-3 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-2)] space-y-1.5"
                              >
                                <p className="text-xs font-medium text-[var(--text-primary)] m-0">
                                  {isObj ? imp.what : imp}
                                </p>
                                {isObj && imp.codeQuote && (
                                  <pre className="m-0 p-2 rounded-[var(--radius-xs)] bg-[var(--surface-1)] border border-[var(--border-subtle)] font-mono text-[11px] text-[var(--warning)] whitespace-pre-wrap break-all">
                                    {imp.codeQuote}
                                  </pre>
                                )}
                                {isObj && imp.howToFix && (
                                  <p className="text-[11px] text-[var(--success)] m-0">
                                    Fix: {imp.howToFix}
                                  </p>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </>
                  )}

                  {resultTab === "functions" && (
                    <>
                      {fnCount === 0 ? (
                        <EmptyState title="No functions identified" />
                      ) : (
                        result.functions.map((fn, idx) => (
                          <div
                            key={idx}
                            onClick={() => {
                              const firstLine = String(fn.lineRange || "").split("-")[0];
                              if (firstLine) jumpToLine(firstLine);
                            }}
                            className="p-3 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-2)] hover:border-[var(--border-strong)] space-y-1.5 cursor-pointer transition-colors"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-xs font-semibold text-[var(--accent)] truncate">
                                {fn.name}
                              </span>
                              <Badge
                                tone={
                                  fn.complexity === "HIGH"
                                    ? "danger"
                                    : fn.complexity === "MEDIUM"
                                      ? "warning"
                                      : "success"
                                }
                                mono
                                size="sm"
                              >
                                {fn.complexity}
                              </Badge>
                            </div>
                            {fn.lineRange && (
                              <div className="font-mono text-[11px] text-[var(--text-tertiary)]">
                                Lines {fn.lineRange}
                              </div>
                            )}
                            <p className="text-xs text-[var(--text-secondary)] m-0 leading-relaxed">
                              {fn.purpose}
                            </p>
                            {fn.improvement && (
                              <p className="text-[11px] text-[var(--success)] m-0">
                                {fn.improvement}
                              </p>
                            )}
                          </div>
                        ))
                      )}
                    </>
                  )}

                  {resultTab === "lines" && (
                    <>
                      {notableCount === 0 ? (
                        <EmptyState title="No notable lines flagged" />
                      ) : (
                        result.notableLines.map((line, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => jumpToLine(line.number)}
                            className="w-full text-left p-3 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-2)] hover:border-[var(--border-focus)] space-y-1.5 cursor-pointer transition-colors"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <Badge tone="neutral" mono size="sm">
                                L{line.number}
                              </Badge>
                              <div className="flex items-center gap-1">
                                {line.securityFlag && (
                                  <Badge tone="danger" size="sm">
                                    Security
                                  </Badge>
                                )}
                                {line.improvement && (
                                  <Badge tone="warning" size="sm">
                                    Improve
                                  </Badge>
                                )}
                              </div>
                            </div>
                            {line.code && (
                              <pre className="m-0 font-mono text-[11px] text-[var(--text-primary)] whitespace-pre-wrap break-all">
                                {line.code}
                              </pre>
                            )}
                            {line.explanation && (
                              <p className="text-xs text-[var(--text-secondary)] m-0">
                                {line.explanation}
                              </p>
                            )}
                            {line.securityFlag && (
                              <p className="text-[11px] text-[var(--danger)] m-0">
                                {line.securityFlag}
                              </p>
                            )}
                            {line.improvement && (
                              <p className="text-[11px] text-[var(--warning)] m-0">
                                {line.improvement}
                              </p>
                            )}
                          </button>
                        ))
                      )}
                    </>
                  )}

                  {resultTab === "security" && (
                    <>
                      <div className="p-3 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-2)] space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-[var(--text-primary)]">
                            Security Posture
                          </span>
                          <Badge tone={RISK_TONE[risk] || "neutral"} mono size="sm">
                            {risk}
                          </Badge>
                        </div>
                        <p className="text-xs text-[var(--text-secondary)] m-0 leading-relaxed">
                          {result.securityReport?.summary || "No security summary provided."}
                        </p>
                      </div>

                      {vulnCount === 0 ? (
                        <EmptyState
                          title="No vulnerabilities detected"
                          description="Static and AI security inspection found no issues in this file."
                        />
                      ) : (
                        result.securityReport.vulnerabilities.map((vuln, idx) => {
                          const firstLine = vuln.lineNumbers?.[0];
                          return (
                            <div
                              key={idx}
                              onClick={() => firstLine && jumpToLine(firstLine)}
                              className={`p-3 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-2)] space-y-2 ${firstLine ? "cursor-pointer hover:border-[var(--border-focus)]" : ""
                                }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <span className="font-mono text-xs font-semibold text-[var(--text-primary)]">
                                  {vuln.title}
                                </span>
                                <Badge
                                  tone={RISK_TONE[vuln.severity] || "neutral"}
                                  mono
                                  size="sm"
                                >
                                  {vuln.severity}
                                </Badge>
                              </div>

                              {vuln.lineNumbers?.length > 0 && (
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  {vuln.lineNumbers.map((ln) => (
                                    <button
                                      key={ln}
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        jumpToLine(ln);
                                      }}
                                      className="font-mono text-[10px] px-1.5 py-0.5 rounded-[var(--radius-xs)] bg-[var(--danger-bg)] text-[var(--danger)] border border-[var(--danger-border)] cursor-pointer hover:opacity-80"
                                    >
                                      Jump to L{ln}
                                    </button>
                                  ))}
                                </div>
                              )}

                              <p className="text-xs text-[var(--text-secondary)] m-0 leading-relaxed">
                                {vuln.description}
                              </p>

                              {vuln.recommendation && (
                                <div className="p-2 rounded-[var(--radius-xs)] bg-[var(--success-bg)] border border-[var(--success-border)] text-[11px] text-[var(--text-primary)]">
                                  <span className="font-semibold text-[var(--success)] mr-1">
                                    Fix:
                                  </span>
                                  {vuln.recommendation}
                                </div>
                              )}
                            </div>
                          );
                        })
                      )}
                    </>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
