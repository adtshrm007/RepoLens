import { useEffect, useState, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import DashboardLayout from "../Components/common/DashboardLayout.jsx";
import api from "../services/api.js";
import { SeverityDonut, SeverityBars } from "../Components/ui/SeverityChart.jsx";
import {
  PageHeader,
  Card,
  CardHeader,
  StatCard,
  FilterBar,
  SearchInput,
  Select,
  Badge,
  Button,
  EmptyState,
  ErrorState,
  SkeletonCard,
} from "../Components/ui/index.js";

const SEVERITIES = ["ALL", "CRITICAL", "HIGH", "MEDIUM", "LOW"];

const SEV_TONE = {
  CRITICAL: "danger",
  HIGH: "warning",
  MEDIUM: "warning",
  LOW: "success",
};

const SEV_COLOR = {
  CRITICAL: "var(--danger)",
  HIGH: "var(--severity-high)",
  MEDIUM: "var(--warning)",
  LOW: "var(--success)",
};

function classifyFinding(f, repoFullName) {
  const typeUpper = (f.type || "").toUpperCase();
  const isManualAI = repoFullName === "local/Local Uploads";

  if (f.category === "DEPENDENCY") {
    return {
      categoryKey: "DEPENDENCY",
      categoryLabel: "Dependency Advisory (OSV)",
      provenance: "Deterministic · OSV",
      isDeterministic: true,
    };
  }
  if (typeUpper.includes("SECRET") || typeUpper.includes("KEY") || typeUpper.includes("TOKEN")) {
    return {
      categoryKey: "SECRET",
      categoryLabel: "Exposed Secret",
      provenance: isManualAI ? "AI Pattern Analysis" : "Deterministic · Secret Pattern",
      isDeterministic: !isManualAI,
    };
  }
  if (typeUpper.includes("CONFIG")) {
    return {
      categoryKey: "CONFIG",
      categoryLabel: "Configuration",
      provenance: isManualAI ? "AI Pattern Analysis" : "Deterministic · Config Rule",
      isDeterministic: !isManualAI,
    };
  }
  return {
    categoryKey: "SAST",
    categoryLabel: "Source Vulnerability (SAST)",
    provenance: isManualAI ? "AI Pattern Analysis" : "Deterministic · Tree-sitter SAST",
    isDeterministic: !isManualAI,
  };
}

function normalizeScanFindings(scanPayload) {
  const repoName = scanPayload.repository?.name || "Unknown";
  const repoFullName = scanPayload.repository?.fullName || repoName;
  const scanId = scanPayload.id;
  const scanDate = scanPayload.createdAt;

  const rawSec = Array.isArray(scanPayload.securityFindings)
    ? scanPayload.securityFindings
    : Array.isArray(scanPayload.findings)
    ? scanPayload.findings
    : [];

  const ruleFindings = Array.isArray(scanPayload.findings)
    ? scanPayload.findings.filter(
        (f) => f.category === "SECURITY" || f.category === "DEPENDENCY"
      )
    : [];

  const seen = new Set();
  const merged = [];

  for (const item of [...ruleFindings, ...rawSec]) {
    const line = item.startLine ?? item.lineNumber ?? item.line ?? 0;
    const key = `${(item.type || item.symbol || "").toUpperCase()}::${item.file || item.symbol || ""}::${line}`;
    if (seen.has(key)) continue;
    seen.add(key);

    const meta = classifyFinding(item, repoFullName);
    merged.push({
      ...item,
      _scanId: scanId,
      _scanDate: scanDate,
      _repoName: repoName,
      _repoFullName: repoFullName,
      _line: line,
      _categoryKey: meta.categoryKey,
      _categoryLabel: meta.categoryLabel,
      _provenance: meta.provenance,
      _isDeterministic: meta.isDeterministic,
    });
  }

  return merged;
}

async function fetchSecurityData(scopeScanId) {
  const { data: history } = await api.get("/analysis/history");
  const scans = Array.isArray(history) ? history : [];

  if (scans.length === 0) {
    return { scans: [], findings: [] };
  }

  let targetScans = [];
  if (scopeScanId && scopeScanId !== "latest-per-repo") {
    const match = scans.find((s) => s.id === scopeScanId);
    if (match) targetScans = [match];
  } else {
    // Latest completed scan per unique repository (up to 6 repos)
    const byRepo = new Map();
    for (const s of scans) {
      if (s.status !== "COMPLETED") continue;
      const key = s.repository?.id || s.repository?.fullName || s.id;
      if (!byRepo.has(key)) byRepo.set(key, s);
    }
    targetScans = Array.from(byRepo.values()).slice(0, 6);
    if (targetScans.length === 0) targetScans = scans.slice(0, 3);
  }

  // Fetch full scan payloads to include RuleEngine + OSV dependency advisories
  const detailedPayloads = await Promise.all(
    targetScans.map((s) =>
      api
        .get(`/scan/${s.id}`)
        .then((r) => r.data)
        .catch(() => s)
    )
  );

  const findings = detailedPayloads.flatMap(normalizeScanFindings);
  return { scans, findings };
}

export default function SecurityPosture() {
  const navigate = useNavigate();

  const [scans, setScans] = useState([]);
  const [findings, setFindings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filters & Grouping
  const [scopeScanId, setScopeScanId] = useState("latest-per-repo");
  const [severityFilter, setSeverityFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [repoFilter, setRepoFilter] = useState("ALL");
  const [groupBy, setGroupBy] = useState("category"); // "category" | "repository" | "none"
  const [search, setSearch] = useState("");

  useEffect(() => {
    let active = true;
    fetchSecurityData(scopeScanId)
      .then((res) => {
        if (!active) return;
        setScans(res.scans);
        setFindings(res.findings);
      })
      .catch((err) => {
        if (active) setError(err?.response?.data?.message || "Failed to load security findings.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [scopeScanId]);

  const handleScopeChange = (val) => {
    setLoading(true);
    setError("");
    setScopeScanId(val);
  };

  const handleRetry = useCallback(() => {
    setLoading(true);
    setError("");
    fetchSecurityData(scopeScanId)
      .then((res) => {
        setScans(res.scans);
        setFindings(res.findings);
      })
      .catch((err) => {
        setError(err?.response?.data?.message || "Failed to load security findings.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [scopeScanId]);

  const counts = useMemo(() => {
    const c = { CRITICAL: 0, HIGH: 0, MEDIUM: 0, LOW: 0 };
    findings.forEach((f) => {
      const s = f.severity?.toUpperCase();
      if (c[s] !== undefined) c[s]++;
    });
    return c;
  }, [findings]);

  const repositories = useMemo(() => {
    const set = new Set();
    findings.forEach((f) => {
      if (f._repoFullName) set.add(f._repoFullName);
    });
    return Array.from(set).sort();
  }, [findings]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return findings.filter((f) => {
      if (severityFilter !== "ALL" && f.severity?.toUpperCase() !== severityFilter) return false;
      if (categoryFilter !== "ALL" && f._categoryKey !== categoryFilter) return false;
      if (repoFilter !== "ALL" && f._repoFullName !== repoFilter) return false;
      if (q) {
        const hay = `${f.type || ""} ${f.symbol || ""} ${f.file || ""} ${f._repoFullName || ""} ${
          f.description || ""
        } ${f.explanation || ""} ${f.cve || ""} ${f.cwe || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [findings, severityFilter, categoryFilter, repoFilter, search]);

  const grouped = useMemo(() => {
    if (groupBy === "none") return [["All Findings", filtered]];
    const map = new Map();
    for (const f of filtered) {
      const key = groupBy === "repository" ? f._repoFullName : f._categoryLabel;
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(f);
    }
    return Array.from(map.entries());
  }, [filtered, groupBy]);

  const canOpenInExplorer = (f) => {
    return (
      f._repoFullName &&
      f._repoFullName.includes("/") &&
      !f._repoFullName.startsWith("local/") &&
      Boolean(f.file) &&
      f._categoryKey !== "DEPENDENCY"
    );
  };

  const handleFindingNavigate = (f) => {
    if (canOpenInExplorer(f)) {
      const [owner, repo] = f._repoFullName.split("/");
      const params = new URLSearchParams({
        owner,
        repo,
        file: f.file,
      });
      if (f._line) params.set("line", String(f._line));
      navigate(`/explorer?${params.toString()}`);
      return;
    }
    navigate(`/scan/${f._scanId}?tab=security`);
  };

  return (
    <DashboardLayout>
      <div className="space-y-4 page-enter">
        <PageHeader
          eyebrow="Security Posture"
          title="Vulnerability & Secret Management"
          description="Deterministic SAST detections, exposed secrets, and OSV dependency advisories across scanned repositories."
          actions={
            <div className="flex items-center gap-2">
              <Select
                size="sm"
                value={scopeScanId}
                onChange={(e) => handleScopeChange(e.target.value)}
                options={[
                  { value: "latest-per-repo", label: "Scope: Latest scan per repo" },
                  ...scans.slice(0, 15).map((s) => ({
                    value: s.id,
                    label: `${s.repository?.fullName || "Manual"} (${s.id.substring(0, 6)})`,
                  })),
                ]}
              />
              <Button variant="outline" size="sm" onClick={handleRetry} disabled={loading}>
                Refresh
              </Button>
            </div>
          }
        />

        {/* Deterministic vs Pattern-based Disclaimer */}
        <div className="px-4 py-2.5 rounded-[var(--radius-md)] border border-[var(--info-border)] bg-[var(--info-bg)] text-xs text-[var(--text-secondary)] flex items-start gap-2.5">
          <svg
            className="w-4 h-4 text-[var(--info)] shrink-0 mt-0.5"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
          </svg>
          <span>
            <strong className="text-[var(--text-primary)]">Detection provenance:</strong>{" "}
            Tree-sitter AST rules, secret regexes, and OSV dependency matches are deterministic static checks, while remediation summaries may be AI-generated. Pattern-based findings indicate potential risk and require verification in runtime context.
          </span>
        </div>

        {error ? (
          <ErrorState message={error} onRetry={handleRetry} />
        ) : (
          <>
            {/* Severity KPIs & Distribution Chart */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-5 gap-3">
                <StatCard
                  label="Total"
                  value={findings.length}
                  sublabel="All severities"
                  loading={loading}
                />
                <StatCard
                  label="Critical"
                  value={counts.CRITICAL}
                  tone={counts.CRITICAL > 0 ? "danger" : "default"}
                  loading={loading}
                />
                <StatCard
                  label="High"
                  value={counts.HIGH}
                  tone={counts.HIGH > 0 ? "warning" : "default"}
                  loading={loading}
                />
                <StatCard
                  label="Medium"
                  value={counts.MEDIUM}
                  tone={counts.MEDIUM > 0 ? "warning" : "default"}
                  loading={loading}
                />
                <StatCard
                  label="Low"
                  value={counts.LOW}
                  tone={counts.LOW > 0 ? "success" : "default"}
                  loading={loading}
                />
              </div>

              <Card padding="md" className="lg:col-span-5">
                <CardHeader title="Severity Distribution" />
                {loading ? (
                  <SkeletonCard lines={2} />
                ) : (
                  <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-4">
                    <SeverityDonut data={counts} size={84} />
                    <div className="flex-1 w-full min-w-0">
                      <SeverityBars data={counts} />
                    </div>
                  </div>
                )}
              </Card>
            </div>

            {/* Filter Bar */}
            <FilterBar
              left={
                <>
                  <div className="flex items-center gap-1 flex-wrap">
                    {SEVERITIES.map((s) => (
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
                  <SearchInput
                    size="sm"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    onClear={() => setSearch("")}
                    placeholder="Search rule, file, CVE, CWE..."
                    className="w-full sm:w-56"
                  />
                </>
              }
              right={
                <>
                  <Select
                    size="sm"
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    options={[
                      { value: "ALL", label: "All categories" },
                      { value: "SAST", label: "SAST / Source" },
                      { value: "DEPENDENCY", label: "Dependencies" },
                      { value: "SECRET", label: "Secrets" },
                      { value: "CONFIG", label: "Config" },
                    ]}
                  />
                  {repositories.length > 1 && (
                    <Select
                      size="sm"
                      value={repoFilter}
                      onChange={(e) => setRepoFilter(e.target.value)}
                      options={[
                        { value: "ALL", label: "All repositories" },
                        ...repositories.map((r) => ({ value: r, label: r })),
                      ]}
                    />
                  )}
                  <Select
                    size="sm"
                    value={groupBy}
                    onChange={(e) => setGroupBy(e.target.value)}
                    options={[
                      { value: "category", label: "Group: Category" },
                      { value: "repository", label: "Group: Repository" },
                      { value: "none", label: "Flat list" },
                    ]}
                  />
                </>
              }
            />

            {/* Grouped Findings */}
            {loading ? (
              <div className="space-y-3">
                <SkeletonCard lines={3} />
                <SkeletonCard lines={3} />
              </div>
            ) : filtered.length === 0 ? (
              <EmptyState
                title={
                  findings.length === 0
                    ? "No security findings recorded"
                    : "No findings match your filters"
                }
                description={
                  findings.length === 0
                    ? "Run a repository scan to inspect SAST vulnerabilities, secrets, and dependency advisories."
                    : "Try relaxing your severity, category, or search filters."
                }
                action={
                  findings.length === 0 ? (
                    <Button variant="primary" size="sm" onClick={() => navigate("/repositories")}>
                      Scan a Repository
                    </Button>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSeverityFilter("ALL");
                        setCategoryFilter("ALL");
                        setRepoFilter("ALL");
                        setSearch("");
                      }}
                    >
                      Reset filters
                    </Button>
                  )
                }
              />
            ) : (
              <div className="space-y-6">
                {grouped.map(([groupName, items]) => (
                  <section key={groupName} className="space-y-2.5">
                    <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-1.5">
                      <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] m-0">
                        {groupName}
                      </h2>
                      <Badge tone="neutral" mono size="sm">
                        {items.length}
                      </Badge>
                    </div>

                    <div className="space-y-2.5">
                      {items.map((f, idx) => {
                        const sev = f.severity?.toUpperCase() || "LOW";
                        const col = SEV_COLOR[sev] || "var(--text-primary)";
                        const explorerReady = canOpenInExplorer(f);
                        const title =
                          f._categoryKey === "DEPENDENCY"
                            ? `${f.symbol || "Package"} ${f.metrics?.version || ""}`.trim()
                            : f.type || f.message || "Security Finding";
                        const snippet = f.evidence || f.snippet;
                        const detailText = f.explanation || f.description;

                        return (
                          <Card
                            key={f.id || `${groupName}-${idx}`}
                            padding="md"
                            interactive
                            onClick={() => handleFindingNavigate(f)}
                            className="space-y-2.5"
                            style={{ borderLeft: `3px solid ${col}` }}
                          >
                            {/* Top Row */}
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div className="space-y-1 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <Badge tone={SEV_TONE[sev] || "neutral"} mono size="sm">
                                    {sev}
                                  </Badge>
                                  <span className="font-mono text-[13px] font-semibold text-[var(--text-primary)]">
                                    {title}
                                  </span>
                                  <Badge
                                    tone={f._isDeterministic ? "info" : "accent"}
                                    size="sm"
                                  >
                                    {f._provenance}
                                  </Badge>
                                </div>

                                <div className="flex items-center gap-2 flex-wrap font-mono text-xs text-[var(--text-secondary)]">
                                  <span>{f._repoFullName}</span>
                                  {f.file && (
                                    <>
                                      <span className="text-[var(--text-tertiary)]">·</span>
                                      <span className="text-[var(--text-primary)] break-all">
                                        {f.file}
                                        {f._line ? `:${f._line}` : ""}
                                      </span>
                                    </>
                                  )}
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5 flex-wrap shrink-0">
                                {f.cve && (
                                  <Badge tone="danger" mono size="sm">
                                    {f.cve}
                                  </Badge>
                                )}
                                {f.cwe && (
                                  <Badge tone="info" mono size="sm">
                                    {f.cwe}
                                  </Badge>
                                )}
                                {f.cvss && (
                                  <Badge tone="warning" mono size="sm">
                                    CVSS {f.cvss}
                                  </Badge>
                                )}
                                {f.confidence && (
                                  <Badge tone="neutral" mono size="sm">
                                    {f.confidence}
                                  </Badge>
                                )}
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleFindingNavigate(f);
                                  }}
                                >
                                  {explorerReady ? "Inspect Line →" : "Open Scan →"}
                                </Button>
                              </div>
                            </div>

                            {/* Detection Details */}
                            {detailText && (
                              <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed m-0">
                                {detailText}
                              </p>
                            )}

                            {/* Code Evidence */}
                            {snippet && (
                              <pre className="m-0 p-3 rounded-[var(--radius-sm)] bg-[var(--surface-2)] border border-[var(--border-subtle)] font-mono text-xs text-[var(--danger)] overflow-x-auto">
                                {snippet}
                              </pre>
                            )}

                            {/* Remediation */}
                            {f.recommendation && (
                              <div className="px-3 py-2 rounded-[var(--radius-sm)] bg-[var(--success-bg)] border border-[var(--success-border)] text-xs text-[var(--text-primary)]">
                                <span className="font-semibold text-[var(--success)] mr-1.5">
                                  Remediation:
                                </span>
                                <span className="inline">
                                  <ReactMarkdown>{f.recommendation}</ReactMarkdown>
                                </span>
                              </div>
                            )}
                          </Card>
                        );
                      })}
                    </div>
                  </section>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
