import { useEffect, useState, useMemo, useCallback } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import DashboardLayout from "../Components/common/DashboardLayout.jsx";
import api from "../services/api.js";
import {
  PageHeader,
  Card,
  CardHeader,
  Select,
  Badge,
  Button,
  EmptyState,
  ErrorState,
  SkeletonTable,
} from "../Components/ui/index.js";

function isSubScoreMeasured(scan, key) {
  if (!scan?.healthScore) return false;
  if (scan.repository?.fullName === "local/Local Uploads" && key !== "overall") {
    const { maintainability = 0, security = 0, architecture = 0, documentation = 0 } =
      scan.healthScore;
    if (maintainability === 0 && security === 0 && architecture === 0 && documentation === 0) {
      return false;
    }
  }
  return scan.healthScore[key] != null;
}

function getMetricValue(scan, key) {
  if (!scan?.metrics) return null;
  if (scan.repository?.fullName === "local/Local Uploads" && (scan.analyzedFiles || 0) <= 1) {
    // Manual uploads do not run FileMetrics aggregation
    if (scan.metrics[key] == null || scan.metrics[key] === 0) return null;
  }
  return scan.metrics[key] ?? null;
}

function findingFingerprint(f) {
  return `${(f.type || "").toUpperCase()}::${f.file || ""}::${f.lineNumber || 0}::${(
    f.severity || ""
  ).toUpperCase()}`;
}

function DeltaPill({ valA, valB, higherBetter = true, unit = "" }) {
  if (valA == null || valB == null || typeof valA !== "number" || typeof valB !== "number") {
    return (
      <Badge tone="neutral" size="sm">
        Incomparable
      </Badge>
    );
  }
  const diff = Math.round((valB - valA) * 10) / 10;
  if (diff === 0) {
    return (
      <Badge tone="neutral" mono size="sm">
        ±0{unit}
      </Badge>
    );
  }
  const improved = higherBetter ? diff > 0 : diff < 0;
  const sign = diff > 0 ? `+${diff}` : `${diff}`;
  return (
    <Badge tone={improved ? "success" : "danger"} mono size="sm">
      {sign}
      {unit} · {improved ? "Improved" : "Regressed"}
    </Badge>
  );
}

export default function CompareScans() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();

  const initialA = params.get("a") || "";
  const initialB = params.get("b") || "";

  const [scanAId, setScanAId] = useState(initialA);
  const [scanBId, setScanBId] = useState(initialB);
  const [history, setHistory] = useState([]);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(Boolean(initialA && initialB));
  const [error, setError] = useState("");

  // Load scan history for dropdown selectors
  useEffect(() => {
    let active = true;
    api
      .get("/analysis/history")
      .then((r) => {
        if (active) setHistory(Array.isArray(r.data) ? r.data : []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Load comparison when query params ?a=...&b=... are present
  useEffect(() => {
    const a = params.get("a");
    const b = params.get("b");
    if (!a || !b) return;
    let active = true;

    Promise.resolve()
      .then(() => {
        if (active) {
          setLoading(true);
          setError("");
        }
        return api.get(`/analysis/compare?a=${encodeURIComponent(a)}&b=${encodeURIComponent(b)}`);
      })
      .then(({ data: d }) => {
        if (active) setData(d);
      })
      .catch((e) => {
        if (active) setError(e?.response?.data?.message || "Failed to load scan comparison.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [params]);

  const runCompare = useCallback(
    (a = scanAId, b = scanBId) => {
      if (!a || !b) return;
      setParams({ a, b });
    },
    [scanAId, scanBId, setParams]
  );

  const handleSwap = () => {
    const nextA = scanBId;
    const nextB = scanAId;
    setScanAId(nextA);
    setScanBId(nextB);
    if (nextA && nextB) {
      setParams({ a: nextA, b: nextB });
    }
  };

  const scanA = data?.scanA || null;
  const scanB = data?.scanB || null;
  const sameRepo =
    scanA && scanB ? scanA.repositoryId === scanB.repositoryId : true;
  const sameScan = scanA && scanB ? scanA.id === scanB.id : false;

  // Vulnerability diffing
  const vulnDiff = useMemo(() => {
    if (!scanA || !scanB) return { added: [], resolved: [], persisting: 0 };
    const listA = scanA.securityFindings || [];
    const listB = scanB.securityFindings || [];

    const mapA = new Map();
    listA.forEach((f) => mapA.set(findingFingerprint(f), f));

    const mapB = new Map();
    listB.forEach((f) => mapB.set(findingFingerprint(f), f));

    const added = [];
    const resolved = [];
    let persisting = 0;

    for (const [fp, f] of mapB.entries()) {
      if (mapA.has(fp)) persisting++;
      else added.push(f);
    }
    for (const [fp, f] of mapA.entries()) {
      if (!mapB.has(fp)) resolved.push(f);
    }

    return { added, resolved, persisting };
  }, [scanA, scanB]);

  const metricRows = useMemo(() => {
    if (!scanA || !scanB) return [];
    const countSev = (scan, sev) =>
      (scan.securityFindings || []).filter((f) => f.severity?.toUpperCase() === sev).length;

    return [
      {
        group: "Health Dimensions",
        label: "Overall Health",
        valA: isSubScoreMeasured(scanA, "overall") ? Math.round(scanA.healthScore.overall) : null,
        valB: isSubScoreMeasured(scanB, "overall") ? Math.round(scanB.healthScore.overall) : null,
        higherBetter: true,
        unit: " pts",
      },
      {
        group: "Health Dimensions",
        label: "Maintainability (35%)",
        valA: isSubScoreMeasured(scanA, "maintainability")
          ? Math.round(scanA.healthScore.maintainability)
          : null,
        valB: isSubScoreMeasured(scanB, "maintainability")
          ? Math.round(scanB.healthScore.maintainability)
          : null,
        higherBetter: true,
        unit: " pts",
      },
      {
        group: "Health Dimensions",
        label: "Security Score (35%)",
        valA: isSubScoreMeasured(scanA, "security") ? Math.round(scanA.healthScore.security) : null,
        valB: isSubScoreMeasured(scanB, "security") ? Math.round(scanB.healthScore.security) : null,
        higherBetter: true,
        unit: " pts",
      },
      {
        group: "Health Dimensions",
        label: "Architecture (20%)",
        valA: isSubScoreMeasured(scanA, "architecture")
          ? Math.round(scanA.healthScore.architecture)
          : null,
        valB: isSubScoreMeasured(scanB, "architecture")
          ? Math.round(scanB.healthScore.architecture)
          : null,
        higherBetter: true,
        unit: " pts",
      },
      {
        group: "Health Dimensions",
        label: "Documentation (10%)",
        valA: isSubScoreMeasured(scanA, "documentation")
          ? Math.round(scanA.healthScore.documentation)
          : null,
        valB: isSubScoreMeasured(scanB, "documentation")
          ? Math.round(scanB.healthScore.documentation)
          : null,
        higherBetter: true,
        unit: " pts",
      },
      {
        group: "Complexity & Size",
        label: "Files Analyzed",
        valA: scanA.analyzedFiles ?? null,
        valB: scanB.analyzedFiles ?? null,
        higherBetter: true,
        neutralDelta: true,
      },
      {
        group: "Complexity & Size",
        label: "Total Lines of Code",
        valA: getMetricValue(scanA, "linesOfCode"),
        valB: getMetricValue(scanB, "linesOfCode"),
        higherBetter: false,
        neutralDelta: true,
      },
      {
        group: "Complexity & Size",
        label: "Functions",
        valA: getMetricValue(scanA, "functionCount"),
        valB: getMetricValue(scanB, "functionCount"),
        higherBetter: false,
        neutralDelta: true,
      },
      {
        group: "Complexity & Size",
        label: "Avg Function Length",
        valA:
          getMetricValue(scanA, "avgFunctionLength") != null
            ? Math.round(getMetricValue(scanA, "avgFunctionLength"))
            : null,
        valB:
          getMetricValue(scanB, "avgFunctionLength") != null
            ? Math.round(getMetricValue(scanB, "avgFunctionLength"))
            : null,
        higherBetter: false,
        unit: " ln",
      },
      {
        group: "Complexity & Size",
        label: "Max Nesting Depth",
        valA: getMetricValue(scanA, "nestingDepth"),
        valB: getMetricValue(scanB, "nestingDepth"),
        higherBetter: false,
      },
      {
        group: "Complexity & Size",
        label: "Large Files (>300 LOC)",
        valA: getMetricValue(scanA, "largeFilesCount"),
        valB: getMetricValue(scanB, "largeFilesCount"),
        higherBetter: false,
      },
      {
        group: "Architecture & Coupling",
        label: "Import References",
        valA: getMetricValue(scanA, "dependencyCount"),
        valB: getMetricValue(scanB, "dependencyCount"),
        higherBetter: false,
        neutralDelta: true,
      },
      {
        group: "Architecture & Coupling",
        label: "React Components",
        valA: getMetricValue(scanA, "componentCount"),
        valB: getMetricValue(scanB, "componentCount"),
        higherBetter: true,
        neutralDelta: true,
      },
      {
        group: "Security Findings",
        label: "Total Findings",
        valA: scanA.securityFindings?.length ?? 0,
        valB: scanB.securityFindings?.length ?? 0,
        higherBetter: false,
      },
      {
        group: "Security Findings",
        label: "Critical Findings",
        valA: countSev(scanA, "CRITICAL"),
        valB: countSev(scanB, "CRITICAL"),
        higherBetter: false,
      },
      {
        group: "Security Findings",
        label: "High Findings",
        valA: countSev(scanA, "HIGH"),
        valB: countSev(scanB, "HIGH"),
        higherBetter: false,
      },
    ];
  }, [scanA, scanB]);

  const scanOptions = useMemo(
    () => [
      { value: "", label: "Select a scan..." },
      ...history.map((h) => ({
        value: h.id,
        label: `${h.repository?.fullName || h.repository?.name || "Manual"} · ${
          h.createdAt ? new Date(h.createdAt).toLocaleDateString() : "—"
        } · Score ${h.healthScore?.overall != null ? Math.round(h.healthScore.overall) : "N/A"} (${h.id.substring(0, 6)})`,
      })),
    ],
    [history]
  );

  return (
    <DashboardLayout>
      <div className="space-y-5 page-enter">
        <PageHeader
          eyebrow="Comparison"
          title="Historical Scan Comparison"
          description="Compare a baseline scan against a newer scan to track health, complexity, architecture, and vulnerability changes."
          actions={
            scanA &&
            scanB && (
              <div className="flex items-center gap-2">
                <Button size="sm" variant="outline" onClick={() => navigate(`/scan/${scanA.id}`)}>
                  Open Baseline
                </Button>
                <Button size="sm" variant="outline" onClick={() => navigate(`/scan/${scanB.id}`)}>
                  Open Target
                </Button>
              </div>
            )
          }
        />

        {/* Scan Selectors */}
        <Card padding="md">
          <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr_auto] gap-3 items-end">
            <Select
              label="Previous Scan (Baseline — A)"
              value={scanAId}
              onChange={(e) => setScanAId(e.target.value)}
              options={scanOptions}
            />
            <Button
              variant="ghost"
              size="md"
              onClick={handleSwap}
              disabled={!scanAId && !scanBId}
              title="Swap baseline and target scans"
            >
              ⇄
            </Button>
            <Select
              label="New Scan (Target — B)"
              value={scanBId}
              onChange={(e) => setScanBId(e.target.value)}
              options={scanOptions}
            />
            <Button
              variant="primary"
              size="md"
              loading={loading}
              disabled={!scanAId || !scanBId}
              onClick={() => runCompare(scanAId, scanBId)}
            >
              Compare Scans
            </Button>
          </div>
        </Card>

        {error && (
          <ErrorState
            message={error}
            onRetry={scanAId && scanBId ? () => runCompare(scanAId, scanBId) : undefined}
          />
        )}

        {loading && (
          <Card padding="md">
            <SkeletonTable rows={8} />
          </Card>
        )}

        {!loading && !error && !data && (
          <EmptyState
            title="Select two scans to compare"
            description="Choose a baseline scan and a target scan above, or select two scans from Scans History."
            action={
              <Button variant="outline" size="sm" onClick={() => navigate("/analysis")}>
                Go to Scans History
              </Button>
            }
          />
        )}

        {!loading && !error && scanA && scanB && (
          <>
            {(!sameRepo || sameScan) && (
              <div className="px-4 py-2.5 rounded-[var(--radius-md)] border border-[var(--warning-border)] bg-[var(--warning-bg)] text-xs text-[var(--text-primary)]">
                {sameScan
                  ? "You selected the exact same scan for both Baseline and Target — all deltas are zero."
                  : `Cross-repository comparison (${scanA.repository?.fullName} vs ${scanB.repository?.fullName}). Vulnerability diffs reflect differences between repositories rather than fixes over time.`}
              </div>
            )}

            {/* Headline Health Score Deltas */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {[
                { key: "overall", label: "Overall Health" },
                { key: "maintainability", label: "Maintainability" },
                { key: "security", label: "Security" },
                { key: "architecture", label: "Architecture" },
                { key: "documentation", label: "Documentation" },
              ].map((dim) => {
                const a = isSubScoreMeasured(scanA, dim.key)
                  ? Math.round(scanA.healthScore[dim.key])
                  : null;
                const b = isSubScoreMeasured(scanB, dim.key)
                  ? Math.round(scanB.healthScore[dim.key])
                  : null;
                return (
                  <Card key={dim.key} padding="sm" className="space-y-1.5">
                    <div className="text-[11px] font-medium text-[var(--text-secondary)]">
                      {dim.label}
                    </div>
                    <div className="flex items-baseline gap-2 font-mono">
                      <span className="text-xs text-[var(--text-tertiary)]">
                        {a != null ? a : "N/A"}
                      </span>
                      <span className="text-xs text-[var(--text-tertiary)]">→</span>
                      <span className="text-lg font-bold text-[var(--text-primary)]">
                        {b != null ? b : "N/A"}
                      </span>
                    </div>
                    <DeltaPill valA={a} valB={b} higherBetter />
                  </Card>
                );
              })}
            </div>

            {/* Side-by-Side Metrics Table */}
            <Card padding="none" className="overflow-hidden">
              <div className="overflow-x-auto custom-scrollbar">
                <table className="w-full border-collapse text-left min-w-[640px]">
                  <thead>
                    <tr className="bg-[var(--surface-2)] border-b border-[var(--border-default)]">
                      <th className="px-4 py-2.5 text-[11px] font-medium text-[var(--text-secondary)] uppercase tracking-wider">
                        Metric
                      </th>
                      <th className="px-4 py-2.5 text-[11px] font-medium text-[var(--text-secondary)] uppercase tracking-wider text-right">
                        Baseline ({scanA.id.substring(0, 6)})
                      </th>
                      <th className="px-4 py-2.5 text-[11px] font-medium text-[var(--text-secondary)] uppercase tracking-wider text-right">
                        Target ({scanB.id.substring(0, 6)})
                      </th>
                      <th className="px-4 py-2.5 text-[11px] font-medium text-[var(--text-secondary)] uppercase tracking-wider text-right">
                        Change
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {metricRows.map((row) => (
                      <tr key={row.label} className="hover:bg-[var(--surface-2)]">
                        <td className="px-4 py-2.5 text-[13px] text-[var(--text-primary)]">
                          <span className="text-[11px] font-mono text-[var(--text-tertiary)] mr-2">
                            {row.group}
                          </span>
                          <span className="font-medium">{row.label}</span>
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono text-xs text-[var(--text-secondary)]">
                          {row.valA != null ? row.valA.toLocaleString() : "N/A"}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono text-xs font-semibold text-[var(--text-primary)]">
                          {row.valB != null ? row.valB.toLocaleString() : "N/A"}
                        </td>
                        <td className="px-4 py-2.5 text-right">
                          {row.neutralDelta ? (
                            row.valA != null && row.valB != null ? (
                              <span className="font-mono text-xs text-[var(--text-secondary)]">
                                {row.valB - row.valA > 0
                                  ? `+${(row.valB - row.valA).toLocaleString()}`
                                  : (row.valB - row.valA).toLocaleString()}
                              </span>
                            ) : (
                              <Badge tone="neutral" size="sm">
                                Incomparable
                              </Badge>
                            )
                          ) : (
                            <DeltaPill
                              valA={row.valA}
                              valB={row.valB}
                              higherBetter={row.higherBetter}
                              unit={row.unit || ""}
                            />
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* New & Resolved Vulnerabilities */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card padding="md" className="space-y-3">
                <CardHeader
                  title={`New Vulnerabilities (${vulnDiff.added.length})`}
                  description="Present in Target scan but not in Baseline"
                  action={
                    <Badge tone={vulnDiff.added.length > 0 ? "danger" : "success"} mono size="sm">
                      +{vulnDiff.added.length}
                    </Badge>
                  }
                />
                {vulnDiff.added.length === 0 ? (
                  <EmptyState
                    title="No new vulnerabilities"
                    description="Target scan did not introduce new findings relative to baseline."
                  />
                ) : (
                  <div className="space-y-2 max-h-80 overflow-y-auto custom-scrollbar pr-1">
                    {vulnDiff.added.map((f, i) => (
                      <div
                        key={f.id || i}
                        className="p-3 rounded-[var(--radius-md)] border border-[var(--danger-border)] bg-[var(--danger-bg)] space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-semibold text-[var(--text-primary)]">
                            {f.type}
                          </span>
                          <Badge tone="danger" mono size="sm">
                            {f.severity}
                          </Badge>
                        </div>
                        <div className="font-mono text-[11px] text-[var(--text-secondary)] truncate">
                          {f.file}:{f.lineNumber}
                        </div>
                        {f.description && (
                          <p className="text-xs text-[var(--text-secondary)] m-0 line-clamp-2">
                            {f.description}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </Card>

              <Card padding="md" className="space-y-3">
                <CardHeader
                  title={`Resolved Vulnerabilities (${vulnDiff.resolved.length})`}
                  description={`${vulnDiff.persisting} finding${
                    vulnDiff.persisting === 1 ? "" : "s"
                  } persisted across both scans`}
                  action={
                    <Badge tone={vulnDiff.resolved.length > 0 ? "success" : "neutral"} mono size="sm">
                      −{vulnDiff.resolved.length}
                    </Badge>
                  }
                />
                {vulnDiff.resolved.length === 0 ? (
                  <EmptyState
                    title="No resolved vulnerabilities"
                    description="No baseline findings were cleared in the target scan."
                  />
                ) : (
                  <div className="space-y-2 max-h-80 overflow-y-auto custom-scrollbar pr-1">
                    {vulnDiff.resolved.map((f, i) => (
                      <div
                        key={f.id || i}
                        className="p-3 rounded-[var(--radius-md)] border border-[var(--success-border)] bg-[var(--success-bg)] space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-semibold text-[var(--text-primary)]">
                            {f.type}
                          </span>
                          <Badge tone="success" mono size="sm">
                            {f.severity}
                          </Badge>
                        </div>
                        <div className="font-mono text-[11px] text-[var(--text-secondary)] truncate">
                          {f.file}:{f.lineNumber}
                        </div>
                        {f.description && (
                          <p className="text-xs text-[var(--text-secondary)] m-0 line-clamp-2">
                            {f.description}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>

            {/* Architecture & Documentation Comparison */}
            {(scanA.architecture?.summary || scanB.architecture?.summary) && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <Card padding="md">
                  <CardHeader
                    title="Baseline Architecture Summary"
                    description={scanA.repository?.fullName}
                  />
                  <div className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    <ReactMarkdown>
                      {scanA.architecture?.summary || "No architecture summary recorded."}
                    </ReactMarkdown>
                  </div>
                </Card>
                <Card padding="md">
                  <CardHeader
                    title="Target Architecture Summary"
                    description={scanB.repository?.fullName}
                  />
                  <div className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    <ReactMarkdown>
                      {scanB.architecture?.summary || "No architecture summary recorded."}
                    </ReactMarkdown>
                  </div>
                </Card>
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
