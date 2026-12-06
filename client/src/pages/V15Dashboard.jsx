import { useEffect, useState, useRef, useMemo } from "react";
import { useParams, useNavigate, useSearchParams, Link } from "react-router-dom";
import DashboardLayout from "../Components/common/DashboardLayout.jsx";
import api from "../services/api.js";
import ReactMarkdown from "react-markdown";
import HealthScoreBreakdown from "../Components/ui/HealthScoreBreakdown.jsx";
import ExportModal from "../Components/ui/ExportModal.jsx";
import { SeverityBars, SeverityDonut } from "../Components/ui/SeverityChart.jsx";
import DependencyGraphWorkspace from "../Components/graph/DependencyGraphWorkspace.jsx";
import { CweBadge } from "../Components/ui/Badge.jsx";
import {
  PageHeader,
  Tabs,
  Card,
  CardHeader,
  StatCard,
  DataTable,
  Badge,
  Button,
  SearchInput,
  EmptyState,
  ErrorState,
  SkeletonCard,
} from "../Components/ui/index.js";

const SCAN_MESSAGES = [
  "Scanning repository tree...",
  "Parsing AST and complexity metrics...",
  "Mapping module dependencies...",
  "Running SAST and dependency checks...",
  "Generating architectural insights...",
];

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "health", label: "Health" },
  { id: "architecture", label: "Architecture" },
  { id: "files", label: "Files" },
  { id: "security", label: "Security" },
  { id: "dependencies", label: "Dependencies" },
  { id: "documentation", label: "Documentation" },
  { id: "ai", label: "AI Assistant" },
];

function scoreTone(score) {
  if (score == null) return "neutral";
  if (score >= 80) return "success";
  if (score >= 60) return "warning";
  return "danger";
}

function scoreColor(score) {
  if (score == null) return "var(--text-tertiary)";
  if (score >= 80) return "var(--success)";
  if (score >= 60) return "var(--warning)";
  return "var(--danger)";
}

function ScoreRing({ value, label, color, size = 84 }) {
  const r = size / 2 - 7;
  const circ = 2 * Math.PI * r;
  const fill = ((value || 0) / 100) * circ;
  const cx = size / 2;
  const cy = size / 2;
  return (
    <div className="flex flex-col items-center gap-1.5">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--border-default)" strokeWidth="5" />
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="5"
          strokeDasharray={`${fill} ${circ - fill}`}
          strokeLinecap="round"
          transform={`rotate(-90 ${cx} ${cy})`}
          style={{ transition: "stroke-dasharray 0.6s cubic-bezier(0.2, 0, 0, 1)" }}
        />
        <text
          x={cx}
          y={cy + 5}
          textAnchor="middle"
          fill="var(--text-primary)"
          fontSize={size > 80 ? 16 : 13}
          fontFamily="var(--font-mono)"
          fontWeight="700"
        >
          {value ?? 0}
        </text>
      </svg>
      <span className="text-[11px] font-medium text-[var(--text-secondary)]">{label}</span>
    </div>
  );
}

function ScanProgress({ data }) {
  const pct =
    data.totalFiles > 0
      ? Math.min(100, Math.round((data.analyzedFiles / data.totalFiles) * 100))
      : 5;
  const [msgIdx, setMsgIdx] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setMsgIdx((i) => (i + 1) % SCAN_MESSAGES.length), 2200);
    return () => clearInterval(id);
  }, []);

  return (
    <Card padding="lg" className="flex flex-col items-center justify-center min-h-[55vh] gap-5 text-center">
      <div className="relative w-28 h-28">
        <svg width="112" height="112" viewBox="0 0 112 112">
          <circle cx="56" cy="56" r="46" fill="none" stroke="var(--border-default)" strokeWidth="5" />
          <circle
            cx="56"
            cy="56"
            r="46"
            fill="none"
            stroke="var(--accent)"
            strokeWidth="5"
            strokeDasharray={`${(pct / 100) * 289} 289`}
            strokeLinecap="round"
            transform="rotate(-90 56 56)"
            style={{ transition: "stroke-dasharray 0.5s ease" }}
          />
          <text
            x="56"
            y="62"
            textAnchor="middle"
            fill="var(--text-primary)"
            fontSize="18"
            fontFamily="var(--font-mono)"
            fontWeight="700"
          >
            {pct}%
          </text>
        </svg>
      </div>
      <div className="space-y-1">
        <div className="text-sm font-medium text-[var(--accent)]">{SCAN_MESSAGES[msgIdx]}</div>
        <div className="font-mono text-xs text-[var(--text-tertiary)]">
          {data.analyzedFiles} / {data.totalFiles > 0 ? data.totalFiles : "?"} files processed
        </div>
      </div>
    </Card>
  );
}

function buildFolderTree(files) {
  const tree = {};
  files.forEach((f) => {
    const parts = f.path.split("/");
    const folder = parts.length > 1 ? parts.slice(0, -1).join("/") : "(root)";
    if (!tree[folder]) tree[folder] = { files: 0, loc: 0, functions: 0, size: 0 };
    tree[folder].files++;
    tree[folder].loc += f.metrics?.linesOfCode || 0;
    tree[folder].functions += f.metrics?.functionCount || 0;
    tree[folder].size += f.size || 0;
  });
  return Object.entries(tree).sort((a, b) => b[1].loc - a[1].loc);
}

function computeInsights(files, graph) {
  if (!files || files.length === 0) return {};
  const withMetrics = files.filter((f) => f.metrics);
  const largestFile = [...withMetrics].sort(
    (a, b) => (b.metrics?.linesOfCode || 0) - (a.metrics?.linesOfCode || 0)
  )[0];
  const largestFn = [...withMetrics].sort(
    (a, b) => (b.metrics?.largestFunction || 0) - (a.metrics?.largestFunction || 0)
  )[0];

  const edgeTargets = {};
  (graph?.edges || []).forEach((e) => {
    edgeTargets[e.target] = (edgeTargets[e.target] || 0) + 1;
  });
  const mostConnectedId = Object.entries(edgeTargets).sort((a, b) => b[1] - a[1])[0]?.[0];
  const mostConnectedNode = (graph?.nodes || []).find((n) => n.id === mostConnectedId);

  const totalComponents = files.reduce((s, f) => s + (f.metrics?.componentCount || 0), 0);
  const totalHooks = files.reduce((s, f) => s + (f.metrics?.hookUsage || 0), 0);
  const avgSize = files.length
    ? Math.round(files.reduce((s, f) => s + (f.size || 0), 0) / files.length)
    : 0;
  const folders = buildFolderTree(files);
  const largestFolder = folders[0];

  return {
    largestFile,
    largestFn,
    mostConnectedNode,
    totalComponents,
    totalHooks,
    avgSize,
    largestFolder,
  };
}

function SecurityPanel({ findings = [], repoFullName, onInspectFile }) {
  const [severityFilter, setSeverityFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  const SEVS = ["ALL", "CRITICAL", "HIGH", "MEDIUM", "LOW"];
  const SEV_COLORS = {
    CRITICAL: "var(--danger)",
    HIGH: "var(--severity-high)",
    MEDIUM: "var(--warning)",
    LOW: "var(--success)",
  };

  const counts = { CRITICAL: 0, HIGH: 0, MEDIUM: 0, LOW: 0 };
  findings.forEach((f) => {
    const s = f.severity?.toUpperCase();
    if (counts[s] !== undefined) counts[s]++;
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return findings.filter((f) => {
      if (severityFilter !== "ALL" && f.severity?.toUpperCase() !== severityFilter) return false;
      if (categoryFilter === "DEPENDENCY" && f.category !== "DEPENDENCY") return false;
      if (categoryFilter === "SOURCE" && f.category === "DEPENDENCY") return false;
      if (q) {
        const hay = `${f.type || ""} ${f.file || ""} ${f.description || ""} ${f.explanation || ""} ${f.symbol || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [findings, severityFilter, categoryFilter, search]);

  const canInspect = (f) =>
    Boolean(
      onInspectFile &&
        repoFullName &&
        repoFullName.includes("/") &&
        !repoFullName.startsWith("local/") &&
        f.file &&
        f.category !== "DEPENDENCY"
    );

  return (
    <div className="space-y-4">
      <div className="px-4 py-2.5 rounded-[var(--radius-md)] border border-[var(--info-border)] bg-[var(--info-bg)] text-xs text-[var(--text-secondary)]">
        <strong className="text-[var(--text-primary)]">Static &amp; Pattern Detection:</strong>{" "}
        Findings are generated by deterministic AST/regex/OSV rules (or AI analysis on manual uploads) and require review in runtime context.
      </div>

      <Card padding="md">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <SeverityDonut data={counts} size={96} />
          <div className="flex-1 w-full">
            <SeverityBars data={counts} />
          </div>
        </div>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1 flex-wrap">
          {SEVS.map((s) => (
            <Button
              key={s}
              size="sm"
              variant={severityFilter === s ? "primary" : "outline"}
              onClick={() => setSeverityFilter(s)}
            >
              {s} ({s === "ALL" ? findings.length : counts[s]})
            </Button>
          ))}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Button
            size="sm"
            variant={categoryFilter === "ALL" ? "secondary" : "ghost"}
            onClick={() => setCategoryFilter("ALL")}
          >
            All Sources
          </Button>
          <Button
            size="sm"
            variant={categoryFilter === "SOURCE" ? "secondary" : "ghost"}
            onClick={() => setCategoryFilter("SOURCE")}
          >
            Code / SAST
          </Button>
          <Button
            size="sm"
            variant={categoryFilter === "DEPENDENCY" ? "secondary" : "ghost"}
            onClick={() => setCategoryFilter("DEPENDENCY")}
          >
            Dependencies
          </Button>
          <SearchInput
            size="sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onClear={() => setSearch("")}
            placeholder="Filter findings..."
            className="w-48"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title={`No ${severityFilter === "ALL" ? "" : severityFilter.toLowerCase() + " "}security findings`}
          description="No matching vulnerabilities or exposed secrets were detected."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((f, i) => {
            const sev = f.severity?.toUpperCase() || "LOW";
            const col = SEV_COLORS[sev] || "var(--text-primary)";
            const title = f.type || f.symbol || "Finding";
            const desc = f.description || f.explanation;
            const snippet = f.snippet || f.evidence;
            const line = f.lineNumber ?? f.startLine;
            const inspectable = canInspect(f);

            return (
              <Card
                key={f.id || i}
                padding="md"
                interactive={inspectable}
                onClick={inspectable ? () => onInspectFile(f.file, line) : undefined}
                className="space-y-2.5"
                style={{ borderLeft: `3px solid ${col}` }}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge
                      tone={
                        sev === "CRITICAL"
                          ? "danger"
                          : sev === "HIGH" || sev === "MEDIUM"
                          ? "warning"
                          : "success"
                      }
                      mono
                      size="sm"
                    >
                      {sev}
                    </Badge>
                    <span className="font-mono text-[13px] font-semibold text-[var(--text-primary)]">
                      {title}
                    </span>
                    <Badge
                      tone={repoFullName === "local/Local Uploads" ? "accent" : "info"}
                      size="sm"
                    >
                      {repoFullName === "local/Local Uploads"
                        ? "AI Pattern"
                        : f.category === "DEPENDENCY"
                        ? "Deterministic · OSV"
                        : "Deterministic · SAST"}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-mono text-[var(--text-tertiary)] flex-wrap">
                    {f.cve && <Badge tone="danger" mono size="sm">{f.cve}</Badge>}
                    <CweBadge cwe={f.cwe} />
                    {f.file && (
                      <span>
                        {f.file}
                        {line ? `:${line}` : ""}
                      </span>
                    )}
                    {inspectable && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={(e) => {
                          e.stopPropagation();
                          onInspectFile(f.file, line);
                        }}
                      >
                        Inspect Line →
                      </Button>
                    )}
                  </div>
                </div>

                {desc && (
                  <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed m-0">
                    {desc}
                  </p>
                )}

                {snippet && (
                  <pre className="m-0 p-3 rounded-[var(--radius-sm)] bg-[var(--surface-2)] border border-[var(--border-subtle)] font-mono text-xs text-[var(--danger)] overflow-x-auto">
                    {snippet}
                  </pre>
                )}

                {f.recommendation && (
                  <div className="px-3 py-2 rounded-[var(--radius-sm)] bg-[var(--success-bg)] border border-[var(--success-border)] text-xs text-[var(--text-primary)]">
                    <span className="font-semibold text-[var(--success)] mr-1.5">Fix:</span>
                    <span className="inline">
                      <ReactMarkdown>{f.recommendation}</ReactMarkdown>
                    </span>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

function AIAssistant({ scanId }) {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Ask anything about this scan — architecture, security findings, refactoring priorities, or module interactions.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  const SUGGESTED = [
    "What does this repository do?",
    "What are the main security risks?",
    "How is the architecture structured?",
    "What should I refactor first?",
  ];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async (q = input.trim()) => {
    if (!q || loading) return;
    setInput("");
    const newMessages = [...messages, { role: "user", content: q }];
    setMessages(newMessages);
    setLoading(true);
    try {
      const apiMessages = newMessages.filter(
        (m) => m.role === "user" || (m.role === "assistant" && m.data)
      );
      const { data } = await api.post("/analysis/ask", { scanId, messages: apiMessages });
      setMessages((prev) => [...prev, { role: "assistant", data }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          data: { answer: "Failed to get a response. Please check your connection or API key." },
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card padding="none" className="flex flex-col h-[620px] overflow-hidden">
      <div className="px-4 py-3 border-b border-[var(--border-default)] bg-[var(--surface-2)] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[var(--accent)]" />
          <span className="text-xs font-semibold text-[var(--text-primary)]">
            AI Repository Assistant
          </span>
        </div>
        <span className="text-[11px] font-mono text-[var(--text-tertiary)]">
          Grounded on scan context
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`flex flex-col gap-1 ${m.role === "user" ? "items-end" : "items-start"}`}
          >
            <span className="text-[10px] font-mono uppercase text-[var(--text-tertiary)]">
              {m.role === "user" ? "You" : "Assistant"}
            </span>
            <div
              className={`max-w-[85%] px-3.5 py-2.5 rounded-[var(--radius-lg)] text-[13px] leading-relaxed border ${
                m.role === "user"
                  ? "bg-[var(--accent-subtle)] border-[var(--accent-muted)] text-[var(--text-primary)]"
                  : "bg-[var(--surface-2)] border-[var(--border-default)] text-[var(--text-primary)]"
              }`}
            >
              {m.content && <ReactMarkdown>{m.content}</ReactMarkdown>}
              {m.data && (
                <div className="space-y-3">
                  <ReactMarkdown>{m.data.answer}</ReactMarkdown>
                  {m.data.limitations && (
                    <div className="px-3 py-2 rounded-[var(--radius-sm)] bg-[var(--warning-bg)] border border-[var(--warning-border)] text-xs">
                      <strong className="text-[var(--warning)]">Limitations: </strong>
                      {m.data.limitations}
                    </div>
                  )}
                  {m.data.evidence?.length > 0 && (
                    <div className="px-3 py-2 rounded-[var(--radius-sm)] bg-[var(--surface-1)] border border-[var(--border-subtle)] text-xs">
                      <div className="font-mono text-[10px] uppercase text-[var(--accent)] mb-1">
                        Evidence
                      </div>
                      <ul className="m-0 pl-4 space-y-0.5 text-[var(--text-secondary)]">
                        {m.data.evidence.map((ev, ei) => (
                          <li key={ei}>
                            <code className="text-[var(--accent)]">
                              {ev.file}:{ev.startLine}
                            </code>{" "}
                            {ev.findingId && `(${ev.findingId})`}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {m.data.recommendations?.length > 0 && (
                    <div className="px-3 py-2 rounded-[var(--radius-sm)] bg-[var(--success-bg)] border border-[var(--success-border)] text-xs">
                      <div className="font-mono text-[10px] uppercase text-[var(--success)] mb-1">
                        Recommendations
                      </div>
                      <ul className="m-0 pl-4 space-y-0.5">
                        {m.data.recommendations.map((rec, ri) => (
                          <li key={ri}>{rec}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex items-center gap-1.5 text-xs font-mono text-[var(--accent)]">
            <span>Thinking</span>
            <span className="typing-dot" />
            <span className="typing-dot" />
            <span className="typing-dot" />
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {messages.length < 3 && (
        <div className="px-4 py-2 border-t border-[var(--border-subtle)] flex flex-wrap gap-1.5 bg-[var(--surface-2)]">
          {SUGGESTED.map((s) => (
            <Button key={s} size="sm" variant="outline" onClick={() => send(s)}>
              {s}
            </Button>
          ))}
        </div>
      )}

      <div className="p-3 border-t border-[var(--border-default)] flex items-center gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && (e.preventDefault(), send())}
          placeholder="Ask about this repository..."
          disabled={loading}
          className="flex-1 h-9 px-3 rounded-[var(--radius-sm)] bg-[var(--surface-2)] border border-[var(--border-default)] focus:border-[var(--border-focus)] text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] outline-none"
        />
        <Button variant="primary" size="md" disabled={loading || !input.trim()} onClick={() => send()}>
          Send
        </Button>
      </div>
    </Card>
  );
}

export default function V15Dashboard() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const requestedTabRaw = searchParams.get("tab");
  const normalizedTab =
    requestedTabRaw === "structure"
      ? "files"
      : requestedTabRaw === "insights"
      ? "overview"
      : requestedTabRaw;
  const validRequestedTab = TABS.some((t) => t.id === normalizedTab) ? normalizedTab : null;

  const [data, setData] = useState(null);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filesLoading, setFilesLoading] = useState(false);
  const [localTab, setLocalTab] = useState(validRequestedTab || "overview");
  const [exportOpen, setExportOpen] = useState(false);
  const [fileSearch, setFileSearch] = useState("");

  // Optional live repo docs in Documentation tab
  const [generatedDocs, setGeneratedDocs] = useState(null);
  const [docsLoading, setDocsLoading] = useState(false);
  const [docsError, setDocsError] = useState("");

  const activeTab = validRequestedTab || localTab;
  const setActiveTab = (tabId) => {
    setLocalTab(tabId);
    if (requestedTabRaw) {
      setSearchParams({ tab: tabId }, { replace: true });
    }
  };

  useEffect(() => {
    let intervalId;
    let cancelled = false;

    const fetchData = async () => {
      try {
        const res = await api.get(`/scan/${id}`);
        if (cancelled) return;
        setData(res.data);
        setLoading(false);
        if (res.data.status === "SCANNING" || res.data.status === "ANALYZING") {
          intervalId = setTimeout(fetchData, 3000);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err?.response?.data?.message || "Failed to load scan details.");
          setLoading(false);
        }
      }
    };

    fetchData();
    return () => {
      cancelled = true;
      clearTimeout(intervalId);
    };
  }, [id]);

  // Lazy-fetch files when user visits Files, Overview, or opens Export Modal on a COMPLETED scan
  const filesLoadedRef = useRef(false);
  useEffect(() => {
    if (
      (activeTab === "files" || activeTab === "overview" || exportOpen) &&
      !filesLoadedRef.current &&
      data?.status === "COMPLETED"
    ) {
      filesLoadedRef.current = true;
      let active = true;
      Promise.resolve()
        .then(() => {
          if (active) setFilesLoading(true);
          return api.get(`/scan/${id}/files`);
        })
        .then((r) => {
          if (active) setFiles(Array.isArray(r.data) ? r.data : []);
        })
        .catch(() => {})
        .finally(() => {
          if (active) setFilesLoading(false);
        });
      return () => {
        active = false;
      };
    }
  }, [activeTab, exportOpen, id, data?.status]);

  const handleGenerateRepoDocs = async () => {
    const fullName = data?.repository?.fullName;
    if (!fullName || !fullName.includes("/")) return;
    const [owner, repoName] = fullName.split("/");
    setDocsLoading(true);
    setDocsError("");
    try {
      const res = await api.post("/analysis/generate-docs", { owner, repoName });
      setGeneratedDocs(res.data.markdown);
    } catch (err) {
      setDocsError(err?.response?.data?.message || "No Explorer documentation available for this repo yet.");
    } finally {
      setDocsLoading(false);
    }
  };

  const metrics = data?.metrics || {};
  const health = data?.healthScore || {};
  const security = useMemo(() => data?.securityFindings || [], [data]);
  const findings = useMemo(() => data?.findings || [], [data]);
  const graph = useMemo(() => data?.dependencyGraph || { nodes: [], edges: [] }, [data]);
  const onboarding = data?.onboardingGuide || {};
  const architecture = data?.architecture || {};
  const insights = useMemo(() => computeInsights(files, graph), [files, graph]);

  const allSecurityItems = useMemo(() => {
    const ruleSec = findings.filter(
      (f) => f.category === "SECURITY" || f.category === "DEPENDENCY"
    );
    return [...security, ...ruleSec];
  }, [security, findings]);

  const complexityFindings = useMemo(
    () => findings.filter((f) => f.category === "COMPLEXITY"),
    [findings]
  );

  const folders = useMemo(() => buildFolderTree(files), [files]);
  const maxFolderLOC = useMemo(
    () => Math.max(...folders.map(([, d]) => d.loc), 1),
    [folders]
  );

  const filteredFiles = useMemo(() => {
    const q = fileSearch.trim().toLowerCase();
    const list = q ? files.filter((f) => f.path?.toLowerCase().includes(q)) : files;
    return [...list].sort(
      (a, b) => (b.metrics?.linesOfCode || 0) - (a.metrics?.linesOfCode || 0)
    );
  }, [files, fileSearch]);

  const fileColumns = [
    {
      key: "path",
      header: "File Path",
      render: (f) => (
        <span className="font-mono text-xs text-[var(--text-primary)] break-all">{f.path}</span>
      ),
    },
    {
      key: "loc",
      header: "LOC",
      align: "right",
      render: (f) => (
        <span
          className="font-mono text-xs font-medium"
          style={{
            color: (f.metrics?.linesOfCode || 0) > 300 ? "var(--danger)" : "var(--text-secondary)",
          }}
        >
          {f.metrics?.linesOfCode ?? 0}
        </span>
      ),
    },
    {
      key: "functions",
      header: "Functions",
      align: "right",
      render: (f) => (
        <span className="font-mono text-xs text-[var(--text-secondary)]">
          {f.metrics?.functionCount ?? 0}
        </span>
      ),
    },
    {
      key: "complexity",
      header: "Cyclomatic",
      align: "right",
      render: (f) => (
        <span className="font-mono text-xs text-[var(--text-secondary)]">
          {f.metrics?.cyclomaticComplexity ?? "—"}
        </span>
      ),
    },
    {
      key: "type",
      header: "Type",
      align: "right",
      render: (f) => (
        <Badge tone="neutral" mono size="sm">
          {f.classification?.type || f.extension || "file"}
        </Badge>
      ),
    },
  ];

  const tabItems = useMemo(
    () =>
      TABS.map((t) => ({
        ...t,
        count:
          t.id === "security" && allSecurityItems.length > 0
            ? allSecurityItems.length
            : t.id === "files" && files.length > 0
            ? files.length
            : undefined,
      })),
    [allSecurityItems.length, files.length]
  );

  if (loading) {
    return (
      <DashboardLayout>
        <div className="space-y-4">
          <SkeletonCard lines={2} />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[1, 2, 3, 4].map((i) => (
              <SkeletonCard key={i} lines={2} />
            ))}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !data) {
    return (
      <DashboardLayout>
        <ErrorState
          title="Scan not found"
          message={error || "We could not find this scan or you do not have access."}
          action={
            <Button variant="primary" size="sm" onClick={() => navigate("/analysis")}>
              Back to Scans History
            </Button>
          }
        />
      </DashboardLayout>
    );
  }

  if (data.status === "SCANNING" || data.status === "ANALYZING") {
    return (
      <DashboardLayout>
        <div className="space-y-4 page-enter">
          <PageHeader
            eyebrow={
              <Link
                to="/analysis"
                className="text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
                style={{ textDecoration: "none" }}
              >
                ← Scans History
              </Link>
            }
            title={data.repository?.fullName || "Repository Scan"}
            description="Scan in progress — automatically refreshing every 3 seconds."
          />
          <ScanProgress data={data} />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-4 page-enter">
        <PageHeader
          eyebrow={
            <Link
              to="/analysis"
              className="text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
              style={{ textDecoration: "none" }}
            >
              ← Scans History
            </Link>
          }
          title={data.repository?.fullName || "Scan Report"}
          meta={
            <>
              <Badge tone={data.status === "COMPLETED" ? "success" : "warning"} dot size="sm">
                {data.status}
              </Badge>
              <span className="font-mono text-xs text-[var(--text-tertiary)]">
                ID: {data.id?.substring(0, 8)}
              </span>
              <span className="font-mono text-xs text-[var(--text-tertiary)]">
                Files: {data.analyzedFiles} / {data.totalFiles}
              </span>
              <span className="font-mono text-xs text-[var(--text-tertiary)]">
                {data.createdAt
                  ? new Date(data.createdAt).toLocaleDateString("en-GB", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })
                  : "—"}
              </span>
            </>
          }
          actions={
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate(`/compare?a=${data.id}`)}
              >
                Compare
              </Button>
              <Button variant="secondary" size="sm" onClick={() => setExportOpen(true)}>
                Export
              </Button>
            </>
          }
        />

        <Tabs items={tabItems} activeId={activeTab} onChange={setActiveTab} />

        {/* ── 1. OVERVIEW ── */}
        {activeTab === "overview" && (
          <div className="space-y-4">
            <Card padding="md" style={{ borderLeft: "3px solid var(--accent)" }}>
              <CardHeader title="Repository Intelligence Summary" />
              <div className="text-[13px] text-[var(--text-primary)] leading-relaxed">
                <ReactMarkdown>
                  {data.summary || "No summary available. Run a full scan to generate AI insights."}
                </ReactMarkdown>
              </div>
            </Card>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatCard
                label="Overall Health"
                value={health.overall != null ? `${Math.round(health.overall)}/100` : "—"}
                tone={scoreTone(health.overall)}
              />
              <StatCard
                label="Total Lines"
                value={(metrics.totalLines || 0).toLocaleString()}
                sublabel={`${metrics.fileCount || data.analyzedFiles || 0} files analyzed`}
              />
              <StatCard
                label="Functions"
                value={(metrics.functionCount || 0).toLocaleString()}
                sublabel={`Avg ${Math.round(metrics.avgFunctionLength || 0)} lines · Max nest ${metrics.maxNestingDepth || 0}`}
              />
              <StatCard
                label="Security Findings"
                value={allSecurityItems.length}
                tone={allSecurityItems.length === 0 ? "success" : "warning"}
                sublabel={`${complexityFindings.length} complexity alerts`}
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatCard
                label="Avg Cyclomatic"
                value={metrics.avgCyclomaticComplexity ? metrics.avgCyclomaticComplexity.toFixed(1) : "0"}
                sublabel="Paths per function"
              />
              <StatCard
                label="Avg Cognitive"
                value={metrics.avgCognitiveComplexity ? metrics.avgCognitiveComplexity.toFixed(1) : "0"}
                sublabel="Mental effort"
              />
              <StatCard
                label="Large Files (>300 LOC)"
                value={metrics.largeFilesCount || 0}
                tone={(metrics.largeFilesCount || 0) > 0 ? "warning" : "success"}
              />
              <StatCard
                label="Duplicate Blocks"
                value={metrics.duplicateCodeBlocks || 0}
                sublabel={`${metrics.deadCodeIndicators || 0} dead code indicators`}
              />
            </div>

            {files.length > 0 && (
              <Card padding="md">
                <CardHeader title="Structural Highlights" />
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="p-3 rounded-[var(--radius-md)] bg-[var(--surface-2)] border border-[var(--border-subtle)]">
                    <div className="text-[11px] text-[var(--text-tertiary)]">Largest File</div>
                    <div className="font-mono text-xs font-semibold text-[var(--text-primary)] truncate mt-1">
                      {insights.largestFile?.path?.split("/").pop() || "—"}
                    </div>
                    <div className="font-mono text-[11px] text-[var(--text-secondary)]">
                      {insights.largestFile?.metrics?.linesOfCode || 0} LOC
                    </div>
                  </div>
                  <div className="p-3 rounded-[var(--radius-md)] bg-[var(--surface-2)] border border-[var(--border-subtle)]">
                    <div className="text-[11px] text-[var(--text-tertiary)]">Largest Function</div>
                    <div className="font-mono text-xs font-semibold text-[var(--text-primary)] truncate mt-1">
                      {insights.largestFn?.path?.split("/").pop() || "—"}
                    </div>
                    <div className="font-mono text-[11px] text-[var(--text-secondary)]">
                      {insights.largestFn?.metrics?.largestFunction || 0} lines
                    </div>
                  </div>
                  <div className="p-3 rounded-[var(--radius-md)] bg-[var(--surface-2)] border border-[var(--border-subtle)]">
                    <div className="text-[11px] text-[var(--text-tertiary)]">Most Imported Module</div>
                    <div className="font-mono text-xs font-semibold text-[var(--text-primary)] truncate mt-1">
                      {insights.mostConnectedNode?.label?.split("/").pop() || "—"}
                    </div>
                    <div className="font-mono text-[11px] text-[var(--text-secondary)]">
                      Highest fan-in
                    </div>
                  </div>
                  <div className="p-3 rounded-[var(--radius-md)] bg-[var(--surface-2)] border border-[var(--border-subtle)]">
                    <div className="text-[11px] text-[var(--text-tertiary)]">Largest Folder</div>
                    <div className="font-mono text-xs font-semibold text-[var(--text-primary)] truncate mt-1">
                      {insights.largestFolder?.[0] || "—"}
                    </div>
                    <div className="font-mono text-[11px] text-[var(--text-secondary)]">
                      {insights.largestFolder?.[1]?.loc || 0} LOC
                    </div>
                  </div>
                </div>
              </Card>
            )}
          </div>
        )}

        {/* ── 2. HEALTH ── */}
        {activeTab === "health" && (
          <div className="space-y-4">
            <Card padding="md">
              <CardHeader
                title="Composite Health Score"
                description="Maintainability (35%) · Security (35%) · Architecture (20%) · Documentation (10%)"
              />
              <div className="flex flex-wrap items-center justify-around gap-6 py-2">
                <ScoreRing
                  value={health.overall || 0}
                  label="Overall"
                  color={scoreColor(health.overall)}
                  size={98}
                />
                <ScoreRing value={health.maintainability || 0} label="Maintainability" color="var(--info)" />
                <ScoreRing value={health.security || 0} label="Security" color="var(--success)" />
                <ScoreRing value={health.architecture || 0} label="Architecture" color="var(--warning)" />
                <ScoreRing value={health.documentation || 0} label="Documentation" color="var(--accent)" />
              </div>
            </Card>

            <HealthScoreBreakdown health={health} metrics={metrics} findings={security} />

            {complexityFindings.length > 0 && (
              <Card padding="md" className="space-y-3">
                <CardHeader
                  title={`High-Complexity Functions (${complexityFindings.length})`}
                  description="Functions flagged for elevated cyclomatic, cognitive, or nesting complexity"
                />
                <div className="space-y-2.5">
                  {complexityFindings.map((f, i) => {
                    const m = f.metrics || {};
                    return (
                      <div
                        key={f.id || i}
                        className="p-3.5 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-2)] space-y-2"
                        style={{
                          borderLeft: `3px solid ${
                            f.severity === "VERY_HIGH" ? "var(--danger)" : "var(--warning)"
                          }`,
                        }}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <div className="font-mono text-xs font-semibold text-[var(--text-primary)]">
                              {f.symbol || "Anonymous Function"}
                            </div>
                            <div className="font-mono text-[11px] text-[var(--text-tertiary)]">
                              {f.file}:{f.startLine}
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Badge tone="neutral" mono size="sm">
                              CC: {m.cyclomaticComplexity ?? "—"}
                            </Badge>
                            <Badge tone="neutral" mono size="sm">
                              COG: {m.cognitiveComplexity ?? "—"}
                            </Badge>
                            <Badge tone="neutral" mono size="sm">
                              NEST: {m.maxNestingDepth ?? "—"}
                            </Badge>
                          </div>
                        </div>
                        {f.explanation && (
                          <p className="text-xs text-[var(--text-secondary)] m-0">{f.explanation}</p>
                        )}
                        {f.recommendation && (
                          <div className="px-2.5 py-1.5 rounded-[var(--radius-xs)] bg-[var(--success-bg)] border border-[var(--success-border)] text-xs text-[var(--text-primary)]">
                            <span className="font-semibold text-[var(--success)] mr-1">Tip:</span>
                            {f.recommendation}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </Card>
            )}
          </div>
        )}

        {/* ── 3. ARCHITECTURE ── */}
        {activeTab === "architecture" && (
          <div className="space-y-4">
            <Card padding="md">
              <CardHeader
                title="Architecture Summary"
                description="System design patterns, module roles, and coupling overview"
                action={
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setActiveTab("dependencies")}
                  >
                    View Dependency Graph →
                  </Button>
                }
              />
              {architecture.summary ? (
                <div className="text-[13px] text-[var(--text-primary)] leading-relaxed">
                  <ReactMarkdown>{architecture.summary}</ReactMarkdown>
                </div>
              ) : (
                <EmptyState
                  title="No architecture summary generated"
                  description="Inspect the Dependencies and Files tabs for structural relationships."
                />
              )}
            </Card>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatCard label="Import References" value={metrics.dependencyCount || 0} />
              <StatCard label="React Components" value={metrics.componentCount || 0} />
              <StatCard label="Hook Calls" value={metrics.hookUsageCount || 0} />
              <StatCard
                label="Graph Nodes / Edges"
                value={`${graph.nodes?.length || 0} / ${graph.edges?.length || 0}`}
              />
            </div>

            {(onboarding.entryPoints?.length > 0 || onboarding.moduleFlow?.length > 0) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card padding="md">
                  <CardHeader title="Entry Points" />
                  {onboarding.entryPoints?.length > 0 ? (
                    <ul className="m-0 pl-4 space-y-1.5 font-mono text-xs text-[var(--text-secondary)]">
                      {onboarding.entryPoints.map((ep, i) => (
                        <li key={i}>{ep}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-[var(--text-tertiary)] m-0">None identified.</p>
                  )}
                </Card>
                <Card padding="md">
                  <CardHeader title="Module Execution Flow" />
                  {onboarding.moduleFlow?.length > 0 ? (
                    <ol className="m-0 pl-4 space-y-1.5 font-mono text-xs text-[var(--text-secondary)]">
                      {onboarding.moduleFlow.map((mf, i) => (
                        <li key={i}>{mf}</li>
                      ))}
                    </ol>
                  ) : (
                    <p className="text-xs text-[var(--text-tertiary)] m-0">None identified.</p>
                  )}
                </Card>
              </div>
            )}
          </div>
        )}

        {/* ── 4. FILES ── */}
        {activeTab === "files" && (
          <div className="space-y-4">
            <Card padding="md">
              <CardHeader
                title="Folder Breakdown"
                description="Lines of code and function density grouped by directory"
              />
              {filesLoading ? (
                <SkeletonCard lines={4} />
              ) : folders.length === 0 ? (
                <EmptyState title="No file metrics recorded for this scan" />
              ) : (
                <div className="space-y-2">
                  {folders.map(([folder, fdata]) => (
                    <div
                      key={folder}
                      className="p-2.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-2)]"
                    >
                      <div className="flex items-center justify-between gap-4 text-xs mb-1.5">
                        <span className="font-mono font-medium text-[var(--text-primary)] truncate">
                          {folder}
                        </span>
                        <div className="flex items-center gap-4 font-mono text-[11px] text-[var(--text-secondary)] shrink-0">
                          <span>{fdata.files} files</span>
                          <span>{fdata.loc.toLocaleString()} LOC</span>
                          <span>{fdata.functions} fns</span>
                        </div>
                      </div>
                      <div className="h-1.5 rounded-full bg-[var(--bg-muted)] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[var(--accent)]"
                          style={{ width: `${(fdata.loc / maxFolderLOC) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <div className="flex items-center justify-between gap-3 flex-wrap">
              <h2 className="text-sm font-semibold text-[var(--text-primary)] m-0">
                Analyzed Files ({filteredFiles.length})
              </h2>
              <SearchInput
                size="sm"
                value={fileSearch}
                onChange={(e) => setFileSearch(e.target.value)}
                onClear={() => setFileSearch("")}
                placeholder="Filter files by path..."
                className="w-full sm:w-64"
              />
            </div>

            <DataTable
              columns={fileColumns}
              data={filteredFiles}
              loading={filesLoading}
              minWidth="580px"
              emptyState={<EmptyState title="No matching files" />}
            />
          </div>
        )}

        {/* ── 5. SECURITY ── */}
        {activeTab === "security" && (
          <SecurityPanel
            findings={allSecurityItems}
            repoFullName={data.repository?.fullName}
            onInspectFile={(filePath, lineNum) => {
              const fullName = data.repository?.fullName;
              if (!fullName || !fullName.includes("/")) return;
              const [owner, repo] = fullName.split("/");
              const qp = new URLSearchParams({ owner, repo, file: filePath });
              if (lineNum) qp.set("line", String(lineNum));
              navigate(`/explorer?${qp.toString()}`);
            }}
          />
        )}

        {/* ── 6. DEPENDENCIES ── */}
        {activeTab === "dependencies" && (
          <DependencyGraphWorkspace
            graph={graph}
            repoFullName={data.repository?.fullName}
            heightClass="h-[640px]"
          />
        )}

        {/* ── 7. DOCUMENTATION ── */}
        {activeTab === "documentation" && (
          <div className="space-y-4">
            <Card padding="md">
              <CardHeader
                title="Developer Onboarding Guide"
                description="Automatically generated orientation for contributors"
                action={
                  <Button size="sm" variant="secondary" onClick={() => setExportOpen(true)}>
                    Export Markdown / PDF
                  </Button>
                }
              />
              <div className="text-[13px] text-[var(--text-primary)] leading-relaxed">
                <ReactMarkdown>
                  {onboarding.content || "No onboarding guide generated for this scan."}
                </ReactMarkdown>
              </div>
            </Card>

            {data.repository?.fullName?.includes("/") && (
              <Card padding="md" className="space-y-3">
                <CardHeader
                  title="Synthesized Repository Documentation"
                  description="Generated from Code Explorer file analyses for this repository"
                  action={
                    <Button
                      size="sm"
                      variant="outline"
                      loading={docsLoading}
                      onClick={handleGenerateRepoDocs}
                    >
                      {generatedDocs ? "Regenerate Docs" : "Load Repo Docs"}
                    </Button>
                  }
                />
                {docsError && <ErrorState message={docsError} onRetry={handleGenerateRepoDocs} />}
                {generatedDocs && (
                  <div className="text-[13px] text-[var(--text-primary)] leading-relaxed">
                    <ReactMarkdown>{generatedDocs}</ReactMarkdown>
                  </div>
                )}
              </Card>
            )}
          </div>
        )}

        {/* ── 8. AI ASSISTANT ── */}
        {activeTab === "ai" && <AIAssistant scanId={data.id} />}
      </div>

      <ExportModal
        isOpen={exportOpen}
        onClose={() => setExportOpen(false)}
        scanData={{
          ...data,
          metrics,
          securityFindings: allSecurityItems,
          analyzedFileList: files,
        }}
      />
    </DashboardLayout>
  );
}
