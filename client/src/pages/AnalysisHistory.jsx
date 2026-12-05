import { useEffect, useState, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../Components/common/DashboardLayout.jsx";
import api from "../services/api.js";
import SparkLine from "../Components/ui/SparkLine.jsx";
import {
  PageHeader,
  DataTable,
  Badge,
  Button,
  SearchInput,
  FilterBar,
  EmptyState,
  ErrorState,
} from "../Components/ui/index.js";

function scoreColor(score) {
  if (score == null) return "var(--text-tertiary)";
  if (score >= 80) return "var(--success)";
  if (score >= 60) return "var(--warning)";
  return "var(--danger)";
}

function DeltaBadge({ current, previous }) {
  if (previous == null || current == null) return null;
  const delta = Math.round(current - previous);
  if (delta === 0) {
    return (
      <Badge tone="neutral" mono size="sm">
        ±0
      </Badge>
    );
  }
  const up = delta > 0;
  return (
    <Badge tone={up ? "success" : "danger"} mono size="sm">
      {up ? "↑" : "↓"}
      {Math.abs(delta)}
    </Badge>
  );
}

export default function AnalysisHistory() {
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    api
      .get("/analysis/history")
      .then(({ data }) => {
        if (active) setAnalyses(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (active) setError(err?.response?.data?.message || "Failed to load scan history.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleRetry = useCallback(() => {
    setLoading(true);
    setError("");
    api
      .get("/analysis/history")
      .then(({ data }) => setAnalyses(Array.isArray(data) ? data : []))
      .catch((err) => setError(err?.response?.data?.message || "Failed to load scan history."))
      .finally(() => setLoading(false));
  }, []);

  const repoHistory = useMemo(() => {
    const map = {};
    analyses.forEach((a) => {
      const key = a.repository?.id || a.repository?.fullName || "unknown";
      if (!map[key]) map[key] = [];
      map[key].push(a);
    });
    return map;
  }, [analyses]);

  const getScoreHistory = (a) => {
    const key = a.repository?.id || a.repository?.fullName || "unknown";
    return repoHistory[key] || [];
  };

  const getPrevScore = (a) => {
    const hist = getScoreHistory(a);
    const idx = hist.findIndex((h) => h.id === a.id);
    if (idx >= 0 && idx < hist.length - 1) {
      return hist[idx + 1]?.healthScore?.overall ?? null;
    }
    return null;
  };

  const toggleSelect = (e, id) => {
    e.stopPropagation();
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length < 2) return [...prev, id];
      return prev;
    });
  };

  const handleCompare = () => {
    if (selectedIds.length === 2) {
      navigate(`/compare?a=${selectedIds[0]}&b=${selectedIds[1]}`);
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return analyses;
    return analyses.filter(
      (a) =>
        a.repository?.name?.toLowerCase().includes(q) ||
        a.repository?.fullName?.toLowerCase().includes(q) ||
        a.id?.toLowerCase().includes(q)
    );
  }, [analyses, search]);

  const columns = [
    {
      key: "cmp",
      header: "Cmp",
      width: "52px",
      align: "center",
      render: (analysis) => {
        const isSelected = selectedIds.includes(analysis.id);
        return (
          <button
            type="button"
            aria-label={`Select scan ${analysis.id.substring(0, 8)} for comparison`}
            onClick={(e) => toggleSelect(e, analysis.id)}
            className={`w-4 h-4 rounded-[var(--radius-xs)] border inline-flex items-center justify-center text-[10px] cursor-pointer transition-colors ${
              isSelected
                ? "bg-[var(--accent)] border-[var(--accent)] text-[var(--accent-fg)]"
                : "border-[var(--border-strong)] bg-[var(--surface-1)] hover:border-[var(--accent)]"
            }`}
          >
            {isSelected ? "✓" : ""}
          </button>
        );
      },
    },
    {
      key: "date",
      header: "Scan ID / Date",
      render: (analysis) => (
        <div>
          <div className="font-mono text-[11px] text-[var(--text-tertiary)]">
            {analysis.id?.substring(0, 8)}
          </div>
          <div className="font-mono text-xs text-[var(--text-primary)]">
            {analysis.createdAt
              ? new Date(analysis.createdAt).toLocaleString("en-GB", {
                  day: "2-digit",
                  month: "short",
                  year: "2-digit",
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : "—"}
          </div>
        </div>
      ),
    },
    {
      key: "repository",
      header: "Repository",
      render: (analysis) => (
        <div className="min-w-0">
          <div className="font-medium text-[var(--text-primary)] truncate">
            {analysis.repository?.name || "Unknown"}
          </div>
          <div className="font-mono text-[11px] text-[var(--text-tertiary)] truncate">
            {analysis.repository?.fullName || "Manual upload"}
          </div>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (analysis) => (
        <Badge
          tone={
            analysis.status === "COMPLETED"
              ? "success"
              : analysis.status === "FAILED"
              ? "danger"
              : "warning"
          }
          dot
          size="sm"
        >
          {analysis.status}
        </Badge>
      ),
    },
    {
      key: "security",
      header: "Findings",
      align: "center",
      render: (analysis) => {
        const secTotal = analysis.findings?.length || 0;
        const critical =
          analysis.findings?.filter((f) => f.severity?.toUpperCase() === "CRITICAL").length || 0;
        if (secTotal === 0) return <span className="text-[var(--text-tertiary)]">—</span>;
        return (
          <div className="inline-flex items-center gap-1.5">
            <span className="font-mono text-xs text-[var(--text-primary)]">{secTotal}</span>
            {critical > 0 && (
              <Badge tone="danger" mono size="sm">
                {critical} crit
              </Badge>
            )}
          </div>
        );
      },
    },
    {
      key: "trend",
      header: "Trend",
      align: "center",
      render: (analysis) => {
        const score = analysis.healthScore?.overall;
        const hist = getScoreHistory(analysis);
        const histIdx = hist.findIndex((h) => h.id === analysis.id);
        const trendData = hist
          .slice(histIdx)
          .reverse()
          .map((h) => h.healthScore?.overall || 0)
          .filter(Boolean);
        if (trendData.length <= 1) return <span className="text-[var(--text-tertiary)]">—</span>;
        return (
          <div className="flex justify-center">
            <SparkLine data={trendData} width={64} height={24} color={scoreColor(score)} />
          </div>
        );
      },
    },
    {
      key: "score",
      header: "Health Score",
      align: "right",
      render: (analysis) => {
        const score = analysis.healthScore?.overall;
        const prevScore = getPrevScore(analysis);
        return (
          <div className="inline-flex items-center gap-2 justify-end">
            <DeltaBadge current={score} previous={prevScore} />
            <span className="font-mono text-sm font-bold" style={{ color: scoreColor(score) }}>
              {score != null ? Math.round(score) : "—"}
            </span>
          </div>
        );
      },
    },
    {
      key: "actions",
      header: "",
      align: "right",
      render: (analysis) => (
        <Button
          size="sm"
          variant="outline"
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/scan/${analysis.id}`);
          }}
        >
          View →
        </Button>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-4 page-enter">
        <PageHeader
          eyebrow="Scans"
          title="Analysis History"
          description="Historical log of all repository and manual scans. Select any two scans to compare side-by-side."
          actions={
            selectedIds.length > 0 ? (
              <div className="flex items-center gap-2">
                <Badge tone="accent" mono size="sm">
                  {selectedIds.length}/2 selected
                </Badge>
                <Button
                  variant="primary"
                  size="sm"
                  disabled={selectedIds.length < 2}
                  onClick={handleCompare}
                >
                  Compare Selected
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setSelectedIds([])}>
                  Clear
                </Button>
              </div>
            ) : (
              <Button variant="outline" size="sm" onClick={() => navigate("/repositories")}>
                New Scan
              </Button>
            )
          }
        />

        {error ? (
          <ErrorState message={error} onRetry={handleRetry} />
        ) : (
          <>
            <FilterBar
              left={
                <SearchInput
                  size="sm"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onClear={() => setSearch("")}
                  placeholder="Filter scans by repository or ID..."
                  className="w-full sm:w-72"
                />
              }
              right={
                <span className="font-mono text-xs text-[var(--text-tertiary)]">
                  {filtered.length} {filtered.length === 1 ? "scan" : "scans"}
                </span>
              }
            />

            <DataTable
              columns={columns}
              data={filtered}
              loading={loading}
              minWidth="740px"
              onRowClick={(analysis) => navigate(`/scan/${analysis.id}`)}
              emptyState={
                <EmptyState
                  title="No scans in history"
                  description="Browse your connected repositories to run your first full scan."
                  action={
                    <Button variant="primary" size="sm" onClick={() => navigate("/repositories")}>
                      Browse Repositories
                    </Button>
                  }
                />
              }
            />
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
