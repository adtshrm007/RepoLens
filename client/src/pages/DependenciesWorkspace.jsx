import { useEffect, useState, useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import DashboardLayout from "../Components/common/DashboardLayout.jsx";
import api from "../services/api.js";
import DependencyGraphWorkspace from "../Components/graph/DependencyGraphWorkspace.jsx";
import {
  PageHeader,
  Select,
  Button,
  EmptyState,
  ErrorState,
  SkeletonCard,
} from "../Components/ui/index.js";

export default function DependenciesWorkspace() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedScanId = searchParams.get("scanId") || "";

  const [scans, setScans] = useState([]);
  const [selectedScanId, setSelectedScanId] = useState(requestedScanId);
  const [scanData, setScanData] = useState(null);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [graphLoading, setGraphLoading] = useState(false);
  const [error, setError] = useState("");

  // Load completed scans list
  useEffect(() => {
    let active = true;
    api
      .get("/analysis/history")
      .then(({ data }) => {
        if (!active) return;
        const list = (Array.isArray(data) ? data : []).filter(
          (s) => s.status === "COMPLETED" && s.repository?.fullName !== "local/Local Uploads"
        );
        setScans(list);
        if (!requestedScanId && list.length > 0) {
          setSelectedScanId(list[0].id);
        }
      })
      .catch((err) => {
        if (active) setError(err?.response?.data?.message || "Failed to load scan history.");
      })
      .finally(() => {
        if (active) setHistoryLoading(false);
      });
    return () => {
      active = false;
    };
  }, [requestedScanId]);

  // Fetch full scan payload (with dependencyGraph) for selectedScanId
  useEffect(() => {
    if (!selectedScanId) return;
    let active = true;
    Promise.resolve()
      .then(() => {
        if (active) {
          setGraphLoading(true);
          setError("");
        }
        return api.get(`/scan/${selectedScanId}`);
      })
      .then(({ data }) => {
        if (active) setScanData(data);
      })
      .catch((err) => {
        if (active) setError(err?.response?.data?.message || "Failed to load dependency graph.");
      })
      .finally(() => {
        if (active) setGraphLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedScanId]);

  const handleSelectScan = useCallback(
    (id) => {
      setSelectedScanId(id);
      if (id) setSearchParams({ scanId: id }, { replace: true });
    },
    [setSearchParams]
  );

  const scanOptions = scans.map((s) => ({
    value: s.id,
    label: `${s.repository?.fullName || s.repository?.name || "Repository"} · ${
      s.createdAt ? new Date(s.createdAt).toLocaleDateString() : "—"
    } (${s.id.substring(0, 6)})`,
  }));

  return (
    <DashboardLayout>
      <div className="space-y-4 page-enter">
        <PageHeader
          eyebrow="Architecture"
          title="Dependency Graph Explorer"
          description="Explore module relationships across hierarchical, force-directed, radial, and folder-grouped layouts."
          actions={
            <div className="flex items-center gap-2 flex-wrap">
              {scans.length > 0 && (
                <Select
                  size="sm"
                  aria-label="Select repository scan"
                  value={selectedScanId}
                  onChange={(e) => handleSelectScan(e.target.value)}
                  options={scanOptions}
                />
              )}
              {selectedScanId && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => navigate(`/scan/${selectedScanId}`)}
                >
                  Open Scan Report
                </Button>
              )}
            </div>
          }
        />

        {error ? (
          <ErrorState
            message={error}
            onRetry={selectedScanId ? () => handleSelectScan(selectedScanId) : undefined}
          />
        ) : historyLoading || graphLoading ? (
          <SkeletonCard lines={6} />
        ) : scans.length === 0 ? (
          <EmptyState
            title="No repository scans with dependency graphs"
            description="Run a full repository scan first to visualize module imports and circular dependencies."
            action={
              <Button variant="primary" size="sm" onClick={() => navigate("/repositories")}>
                Browse Repositories
              </Button>
            }
          />
        ) : (
          <DependencyGraphWorkspace
            graph={scanData?.dependencyGraph || { nodes: [], edges: [] }}
            repoFullName={scanData?.repository?.fullName}
            heightClass="h-[calc(100vh-210px)] min-h-[560px]"
          />
        )}
      </div>
    </DashboardLayout>
  );
}
