import { useEffect, useState, useCallback, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import DashboardLayout from "../Components/common/DashboardLayout.jsx";
import ManualAnalysisModal from "../Components/analysis/ManualAnalysisModal.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import api from "../services/api.js";
import SparkLine from "../Components/ui/SparkLine.jsx";
import { SeverityDonut, SeverityBars } from "../Components/ui/SeverityChart.jsx";
import {
  PageHeader,
  Card,
  CardHeader,
  StatCard,
  DataTable,
  Badge,
  Button,
  EmptyState,
  ErrorState,
  SkeletonCard,
} from "../Components/ui/index.js";

const HEALTH_DIMENSIONS = [
  { key: "maintainability", label: "Maintainability", weight: 35, color: "var(--tertiary-accent)" },
  { key: "security", label: "Security", weight: 35, color: "var(--success)" },
  { key: "architecture", label: "Architecture", weight: 20, color: "var(--secondary-accent)" },
  { key: "documentation", label: "Documentation", weight: 10, color: "var(--signal)" },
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

function HealthRing({ score, size = 92 }) {
  const r = size / 2 - 7;
  const circ = 2 * Math.PI * r;
  const safe = score != null ? Math.max(0, Math.min(100, score)) : 0;
  const fill = (safe / 100) * circ;
  const cx = size / 2;
  const cy = size / 2;
  const color = scoreColor(score);

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke="var(--border-default)"
          strokeWidth="6"
        />
        {score != null && (
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth="6"
            strokeDasharray={`${fill} ${circ - fill}`}
            strokeLinecap="round"
            transform={`rotate(-90 ${cx} ${cy})`}
            style={{ transition: "stroke-dasharray 0.6s cubic-bezier(0.2, 0, 0, 1)" }}
          />
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-mono text-xl font-bold leading-none" style={{ color }}>
          {score != null ? Math.round(score) : "—"}
        </span>
        <span className="text-[10px] font-mono text-[var(--text-tertiary)] mt-0.5">
          /100
        </span>
      </div>
    </div>
  );
}

async function loadDashboardStats() {
  try {
    const { data } = await api.get("/analysis/dashboard-stats");
    return data;
  } catch {
    const [reposRes, historyRes] = await Promise.all([
      api.get("/repos"),
      api.get("/analysis/history"),
    ]);
    const repos = Array.isArray(reposRes.data) ? reposRes.data : [];
    const analyses = Array.isArray(historyRes.data) ? historyRes.data : [];
    const validScores = analyses.filter((a) => a.healthScore?.overall != null);
    const avgHealth = validScores.length
      ? Math.round(
          validScores.reduce((s, a) => s + a.healthScore.overall, 0) / validScores.length
        )
      : null;
    const securityBySeverity = { CRITICAL: 0, HIGH: 0, MEDIUM: 0, LOW: 0 };
    analyses.forEach((a) =>
      (a.findings || []).forEach((f) => {
        const sev = f.severity?.toUpperCase();
        if (sev && securityBySeverity[sev] !== undefined) securityBySeverity[sev]++;
      })
    );
    return {
      totalRepositories: repos.length,
      totalScans: analyses.length,
      completedScans: analyses.filter((a) => a.status === "COMPLETED").length,
      totalFilesAnalyzed: 0,
      totalFunctions: 0,
      totalComponents: 0,
      securityBySeverity,
      avgHealth,
      largestRepo: null,
      mostComplexRepo: null,
      recentScans: analyses.slice(0, 6).map((a) => ({
        id: a.id,
        repository: a.repository,
        healthScore: a.healthScore,
        createdAt: a.createdAt,
        totalFiles: 0,
      })),
      healthTrend: validScores.slice(-10).map((a) => ({
        date: a.createdAt,
        overall: a.healthScore.overall,
        repoName: a.repository?.name || "Unknown",
      })),
    };
  }
}

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    let active = true;
    loadDashboardStats()
      .then((data) => {
        if (active) setStats(data);
      })
      .catch((err) => {
        if (active) {
          setError(err?.response?.data?.message || "Failed to load dashboard intelligence.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleRetry = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await loadDashboardStats();
      setStats(data);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load dashboard intelligence.");
    } finally {
      setLoading(false);
    }
  }, []);

  const totalFindings = useMemo(() => {
    if (!stats?.securityBySeverity) return 0;
    return Object.values(stats.securityBySeverity).reduce((s, v) => s + v, 0);
  }, [stats]);

  // Compute average dimension scores from real completed scans in recentScans
  const dimensionAverages = useMemo(() => {
    const scored = (stats?.recentScans || []).filter(
      (s) =>
        s.healthScore &&
        (s.healthScore.maintainability > 0 ||
          s.healthScore.security > 0 ||
          s.healthScore.architecture > 0)
    );
    const source = scored.length > 0 ? scored : (stats?.recentScans || []).filter((s) => s.healthScore);
    if (source.length === 0) return null;

    const avg = (key) =>
      Math.round(
        source.reduce((sum, s) => sum + (s.healthScore?.[key] ?? 0), 0) / source.length
      );

    return {
      overall: stats?.avgHealth ?? avg("overall"),
      maintainability: avg("maintainability"),
      security: avg("security"),
      architecture: avg("architecture"),
      documentation: avg("documentation"),
      sampleCount: source.length,
    };
  }, [stats]);

  const trendValues = useMemo(
    () => (stats?.healthTrend || []).map((t) => t.overall),
    [stats]
  );

  const recentColumns = [
    {
      key: "repository",
      header: "Repository",
      render: (scan) => (
        <div className="min-w-0">
          <div className="font-medium text-[var(--text-primary)] truncate">
            {scan.repository?.name || "Unknown"}
          </div>
          <div className="text-[11px] font-mono text-[var(--text-tertiary)] truncate">
            {scan.repository?.fullName || "Manual upload"}
          </div>
        </div>
      ),
    },
    {
      key: "files",
      header: "Files",
      align: "right",
      render: (scan) => (
        <span className="font-mono text-xs text-[var(--text-secondary)]">
          {scan.analyzedFiles ?? scan.totalFiles ?? 0}
        </span>
      ),
    },
    {
      key: "date",
      header: "Scanned",
      align: "right",
      render: (scan) => (
        <span className="font-mono text-xs text-[var(--text-secondary)]">
          {scan.createdAt
            ? new Date(scan.createdAt).toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "short",
                year: "2-digit",
              })
            : "—"}
        </span>
      ),
    },
    {
      key: "health",
      header: "Health",
      align: "right",
      render: (scan) => {
        const score = scan.healthScore?.overall;
        if (score == null) return <span className="text-[var(--text-tertiary)]">—</span>;
        return (
          <div className="inline-flex items-center gap-2 justify-end">
            <Badge tone={scoreTone(score)} size="sm">
              {score >= 80 ? "Healthy" : score >= 60 ? "Fair" : "At Risk"}
            </Badge>
            <span className="font-mono font-semibold text-[var(--text-primary)] w-7 text-right">
              {Math.round(score)}
            </span>
          </div>
        );
      },
    },
  ];

  const firstName = user?.name ? `${user.name.split(" ")[0]}'s` : "Repository";

  return (
    <DashboardLayout>
      <div className="space-y-6 page-enter">
        <PageHeader
          eyebrow="Overview"
          title={`${firstName} Intelligence Dashboard`}
          description="Health posture, scan activity, and security distribution across your connected repositories."
          actions={
            <>
              <Button variant="outline" size="md" onClick={() => navigate("/repositories")}>
                Browse Repositories
              </Button>
              <Button variant="primary" size="md" onClick={() => setIsModalOpen(true)}>
                + Manual Analysis
              </Button>
            </>
          }
        />

        {/* GitHub Connection Prompt */}
        {!user?.githubId && (
          <div className="px-4 py-3 rounded-[var(--radius-lg)] border border-[var(--warning-border)] bg-[var(--warning-bg)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start sm:items-center gap-2.5">
              <svg
                className="w-4 h-4 text-[var(--warning)] shrink-0 mt-0.5 sm:mt-0"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
              </svg>
              <div>
                <div className="text-[13px] font-medium text-[var(--text-primary)]">
                  Connect GitHub to scan repositories
                </div>
                <div className="text-xs text-[var(--text-secondary)]">
                  Link your GitHub account for full repository scans, or run manual file analysis anytime.
                </div>
              </div>
            </div>
            <a
              href={`${import.meta.env.VITE_API_URL || "http://localhost:3000"}/auth/github`}
              style={{ textDecoration: "none" }}
              className="shrink-0"
            >
              <Button variant="secondary" size="sm">
                Connect GitHub
              </Button>
            </a>
          </div>
        )}

        {error ? (
          <ErrorState
            title="Unable to load intelligence overview"
            message={error}
            onRetry={handleRetry}
          />
        ) : (
          <>
            {/* Top KPI Summary Row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                label="Repositories"
                value={stats?.totalRepositories ?? 0}
                sublabel="Connected codebases"
                loading={loading}
              />
              <StatCard
                label="Scans Completed"
                value={stats?.completedScans ?? 0}
                sublabel={`${stats?.totalScans ?? 0} total · ${(stats?.totalFilesAnalyzed ?? 0).toLocaleString()} files`}
                loading={loading}
              />
              <StatCard
                label="Average Health"
                value={stats?.avgHealth != null ? `${stats.avgHealth}/100` : "—"}
                sublabel={
                  stats?.avgHealth == null
                    ? "No completed scans"
                    : stats.avgHealth >= 80
                    ? "Healthy posture"
                    : stats.avgHealth >= 60
                    ? "Fair — monitor debt"
                    : "Review recommended"
                }
                tone={scoreTone(stats?.avgHealth)}
                loading={loading}
              />
              <StatCard
                label="Security Findings"
                value={totalFindings}
                sublabel={`${stats?.securityBySeverity?.CRITICAL ?? 0} critical · ${stats?.securityBySeverity?.HIGH ?? 0} high`}
                tone={
                  totalFindings === 0
                    ? "success"
                    : (stats?.securityBySeverity?.CRITICAL ?? 0) > 0
                    ? "danger"
                    : "warning"
                }
                loading={loading}
              />
            </div>

            {/* Health Breakdown + Security & Trends */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Weighted Health Breakdown (35/35/20/10) */}
              <Card padding="md" className="lg:col-span-7 flex flex-col justify-between">
                <CardHeader
                  title="Repository Health Breakdown"
                  description={
                    dimensionAverages
                      ? `Weighted composite across ${dimensionAverages.sampleCount} recent scan${
                          dimensionAverages.sampleCount === 1 ? "" : "s"
                        }`
                      : "Weighted health model: 35% Maintainability · 35% Security · 20% Architecture · 10% Documentation"
                  }
                  action={
                    stats?.recentScans?.[0] && (
                      <Link
                        to={`/scan/${stats.recentScans[0].id}?tab=health`}
                        className="text-xs font-medium text-[var(--accent)] hover:underline"
                        style={{ textDecoration: "none" }}
                      >
                        Latest breakdown →
                      </Link>
                    )
                  }
                />

                {loading ? (
                  <SkeletonCard lines={4} />
                ) : !dimensionAverages ? (
                  <EmptyState
                    title="No health scores yet"
                    description="Run your first repository scan to compute weighted maintainability, security, architecture, and documentation scores."
                    action={
                      <Button size="sm" variant="primary" onClick={() => navigate("/repositories")}>
                        Scan a Repository
                      </Button>
                    }
                  />
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center pt-1">
                    <div className="sm:col-span-4 flex flex-col items-center sm:items-start sm:border-r sm:border-[var(--border-subtle)] sm:pr-4 shrink-0">
                      <HealthRing score={dimensionAverages.overall} size={108} />
                      <span className="mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-secondary)]">
                        Weighted Composite
                      </span>
                    </div>

                    <div className="sm:col-span-8 w-full grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {HEALTH_DIMENSIONS.map((dim) => {
                        const val = dimensionAverages[dim.key];
                        return (
                          <div
                            key={dim.key}
                            className="p-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-2)]"
                          >
                            <div className="flex items-center justify-between text-xs mb-1.5">
                              <span className="font-medium text-[var(--text-primary)]">
                                {dim.label}
                              </span>
                              <span className="font-mono text-[11px] text-[var(--text-tertiary)]">
                                {dim.weight}%
                              </span>
                            </div>
                            <div className="flex items-center gap-2.5">
                              <div className="flex-1 h-1.5 rounded-full bg-[var(--bg-muted)] overflow-hidden">
                                <div
                                  className="h-full rounded-full transition-all duration-500"
                                  style={{ width: `${val}%`, background: dim.color }}
                                />
                              </div>
                              <span
                                className="font-mono text-sm font-semibold w-8 text-right"
                                style={{ color: scoreColor(val) }}
                              >
                                {val}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </Card>

              {/* Security Severity Distribution */}
              <Card padding="md" className="lg:col-span-5 flex flex-col justify-between">
                <CardHeader
                  title="Security Severity Distribution"
                  description="Aggregated findings across scanned repositories"
                  action={
                    <Link
                      to="/security"
                      className="text-xs font-medium text-[var(--accent)] hover:underline"
                      style={{ textDecoration: "none" }}
                    >
                      Inspect →
                    </Link>
                  }
                />

                {loading ? (
                  <SkeletonCard lines={3} />
                ) : (
                  <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-4 py-1">
                    <SeverityDonut
                      data={
                        stats?.securityBySeverity || {
                          CRITICAL: 0,
                          HIGH: 0,
                          MEDIUM: 0,
                          LOW: 0,
                        }
                      }
                      size={88}
                    />
                    <div className="flex-1 w-full min-w-0">
                      <SeverityBars
                        data={
                          stats?.securityBySeverity || {
                            CRITICAL: 0,
                            HIGH: 0,
                            MEDIUM: 0,
                            LOW: 0,
                          }
                        }
                      />
                    </div>
                  </div>
                )}
              </Card>
            </div>

            {/* Recently Scanned Repositories + Health Trend & Activity + Quick Actions */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Recently Scanned Repositories */}
              <div className="lg:col-span-8 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-xs font-mono uppercase tracking-[0.08em] font-semibold text-[var(--text-primary)] m-0">
                    Recently Scanned Repositories
                  </h2>
                  <Link
                    to="/analysis"
                    className="text-xs font-medium text-[var(--accent)] hover:underline"
                    style={{ textDecoration: "none" }}
                  >
                    View all scans →
                  </Link>
                </div>

                <DataTable
                  columns={recentColumns}
                  data={stats?.recentScans || []}
                  loading={loading}
                  minWidth="460px"
                  onRowClick={(scan) => navigate(`/scan/${scan.id}`)}
                  emptyState={
                    <EmptyState
                      title="No repository scans yet"
                      description="Select a connected GitHub repository or paste code manually to run your first scan."
                      action={
                        <div className="flex items-center gap-2">
                          <Button size="sm" variant="primary" onClick={() => setIsModalOpen(true)}>
                            Manual Analysis
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => navigate("/repositories")}>
                            Browse Repos
                          </Button>
                        </div>
                      }
                    />
                  }
                />
              </div>

              {/* Right Column: Health Trend, Recent Scan Activity & Quick Actions */}
              <div className="lg:col-span-4 flex flex-col gap-4">
                {/* Health Trend */}
                <Card padding="md">
                  <CardHeader
                    title="Repository Health Trend"
                    description={
                      trendValues.length > 1
                        ? `Last ${trendValues.length} completed scans`
                        : "Score trajectory"
                    }
                  />
                  {loading ? (
                    <SkeletonCard lines={2} />
                  ) : trendValues.length > 1 ? (
                    <div className="space-y-2.5">
                      <div className="flex items-baseline justify-between">
                        <span
                          className="font-mono text-2xl font-bold"
                          style={{ color: scoreColor(trendValues[trendValues.length - 1]) }}
                        >
                          {Math.round(trendValues[trendValues.length - 1])}
                        </span>
                        {(() => {
                          const cur = trendValues[trendValues.length - 1];
                          const prev = trendValues[trendValues.length - 2];
                          const d = Math.round(cur - prev);
                          return (
                            <Badge tone={d > 0 ? "success" : d < 0 ? "danger" : "neutral"} mono size="sm">
                              {d > 0 ? `+${d}` : d === 0 ? "0" : d} vs prev
                            </Badge>
                          );
                        })()}
                      </div>
                      <SparkLine
                        data={trendValues}
                        height={54}
                        color="var(--signal)"
                        showDots
                      />
                    </div>
                  ) : (
                    <p className="text-xs text-[var(--text-tertiary)] m-0 py-3">
                      Complete at least 2 scans to visualize health trends over time.
                    </p>
                  )}
                </Card>

                {/* Recent Scan Activity */}
                <Card padding="md">
                  <CardHeader title="Recent Scan Activity" />
                  {loading ? (
                    <SkeletonCard lines={3} />
                  ) : (stats?.healthTrend || []).length > 0 ? (
                    <div className="flex flex-col divide-y divide-[var(--border-subtle)]">
                      {[...(stats.healthTrend || [])]
                        .reverse()
                        .slice(0, 4)
                        .map((item, idx) => (
                          <div
                            key={`${item.repoName}-${idx}`}
                            className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-medium text-[var(--text-primary)] truncate">
                                {item.repoName}
                              </div>
                              <div className="text-[11px] font-mono text-[var(--text-tertiary)]">
                                {item.date
                                  ? new Date(item.date).toLocaleDateString("en-GB", {
                                      day: "2-digit",
                                      month: "short",
                                    })
                                  : "—"}
                              </div>
                            </div>
                            <Badge tone={scoreTone(item.overall)} mono size="sm">
                              {Math.round(item.overall)}
                            </Badge>
                          </div>
                        ))}
                    </div>
                  ) : (
                    <p className="text-xs text-[var(--text-tertiary)] m-0">
                      No recent scan activity.
                    </p>
                  )}
                </Card>

                {/* Quick Actions */}
                <Card padding="md">
                  <CardHeader title="Quick Actions" />
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="justify-start"
                      onClick={() => setIsModalOpen(true)}
                    >
                      Manual Scan
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="justify-start"
                      onClick={() => navigate("/repositories")}
                    >
                      Scan Repo
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="justify-start"
                      onClick={() => navigate("/explorer")}
                    >
                      Code Explorer
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="justify-start"
                      onClick={() => navigate("/compare")}
                    >
                      Compare Scans
                    </Button>
                  </div>
                </Card>
              </div>
            </div>
          </>
        )}
      </div>

      <ManualAnalysisModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </DashboardLayout>
  );
}
