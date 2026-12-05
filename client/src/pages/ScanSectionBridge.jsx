import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../Components/common/DashboardLayout.jsx";
import api from "../services/api.js";
import {
  PageHeader,
  DataTable,
  Badge,
  Button,
  EmptyState,
  ErrorState,
} from "../Components/ui/index.js";

const CONFIG = {
  security: {
    eyebrow: "Security Posture",
    title: "Security Findings",
    description: "Select a repository scan to inspect SAST vulnerabilities, secrets, and dependency advisories.",
    tab: "security",
    actionLabel: "Open Security Report",
  },
  dependencies: {
    eyebrow: "Architecture",
    title: "Dependency Graphs",
    description: "Select a repository scan to inspect module dependencies, hotspots, and circular imports.",
    tab: "dependencies",
    actionLabel: "Open Dependency Graph",
  },
};

export default function ScanSectionBridge({ section = "security" }) {
  const cfg = CONFIG[section] || CONFIG.security;
  const navigate = useNavigate();
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api
      .get("/analysis/history")
      .then(({ data }) => {
        if (active) setScans(Array.isArray(data) ? data : []);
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

  const handleRetry = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/analysis/history");
      setScans(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load scan history.");
    } finally {
      setLoading(false);
    }
  }, []);

  const completed = scans.filter((s) => s.status === "COMPLETED");
  const latestScan = completed[0] || scans[0];

  const columns = [
    {
      key: "repository",
      header: "Repository",
      render: (row) => (
        <div className="min-w-0">
          <div className="font-medium text-[var(--text-primary)] truncate">
            {row.repository?.fullName || row.repository?.name || "Manual Analysis"}
          </div>
          <div className="text-[11px] font-mono text-[var(--text-tertiary)]">
            {row.id?.substring(0, 8)}
          </div>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <Badge tone={row.status === "COMPLETED" ? "success" : "warning"} dot size="sm">
          {row.status}
        </Badge>
      ),
    },
    {
      key: "score",
      header: "Health",
      align: "right",
      render: (row) => {
        const score = row.healthScore?.overall;
        if (score == null) return <span className="text-[var(--text-tertiary)]">—</span>;
        return (
          <span
            className="font-mono font-semibold"
            style={{
              color:
                score >= 80
                  ? "var(--success)"
                  : score >= 60
                  ? "var(--warning)"
                  : "var(--danger)",
            }}
          >
            {Math.round(score)}
          </span>
        );
      },
    },
    {
      key: "date",
      header: "Scanned",
      align: "right",
      render: (row) => (
        <span className="text-xs text-[var(--text-secondary)] font-mono">
          {row.createdAt ? new Date(row.createdAt).toLocaleDateString() : "—"}
        </span>
      ),
    },
    {
      key: "action",
      header: "",
      align: "right",
      render: (row) => (
        <Button
          size="sm"
          variant="outline"
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/scan/${row.id}?tab=${cfg.tab}`);
          }}
        >
          {cfg.actionLabel}
        </Button>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-5 page-enter">
        <PageHeader
          eyebrow={cfg.eyebrow}
          title={cfg.title}
          description={cfg.description}
          actions={
            latestScan ? (
              <Button
                variant="primary"
                size="md"
                onClick={() => navigate(`/scan/${latestScan.id}?tab=${cfg.tab}`)}
              >
                Open Latest Scan
              </Button>
            ) : (
              <Button variant="primary" size="md" onClick={() => navigate("/repositories")}>
                Browse Repositories
              </Button>
            )
          }
        />

        {error ? (
          <ErrorState message={error} onRetry={handleRetry} />
        ) : (
          <DataTable
            columns={columns}
            data={scans}
            loading={loading}
            onRowClick={(row) => navigate(`/scan/${row.id}?tab=${cfg.tab}`)}
            emptyState={
              <EmptyState
                title="No scans available yet"
                description="Run a repository scan first to inspect security findings and dependency graphs."
                action={
                  <Button variant="primary" size="sm" onClick={() => navigate("/repositories")}>
                    Go to Repositories
                  </Button>
                }
              />
            }
          />
        )}
      </div>
    </DashboardLayout>
  );
}
