import { useEffect, useState, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../Components/common/DashboardLayout.jsx";
import api from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import {
  PageHeader,
  FilterBar,
  SearchInput,
  Select,
  DataTable,
  Badge,
  Button,
  EmptyState,
  ErrorState,
} from "../Components/ui/index.js";

function statusTone(status) {
  if (!status) return "neutral";
  if (status === "COMPLETED") return "success";
  if (status === "SCANNING" || status === "ANALYZING") return "info";
  if (status === "FAILED") return "danger";
  return "neutral";
}

function scoreTone(score) {
  if (score == null) return "neutral";
  if (score >= 80) return "success";
  if (score >= 60) return "warning";
  return "danger";
}

export default function Repositories() {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [repos, setRepos] = useState([]);
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tokenExpired, setTokenExpired] = useState(false);
  const [scanningKey, setScanningKey] = useState(null);

  // Search, filter, sort state
  const [search, setSearch] = useState("");
  const [visibility, setVisibility] = useState("all");
  const [scanFilter, setScanFilter] = useState("all");
  const [languageFilter, setLanguageFilter] = useState("all");
  const [sortBy, setSortBy] = useState("updated");

  const loadData = useCallback(async () => {
    const [reposRes, historyRes] = await Promise.all([
      api.get("/repos"),
      api.get("/analysis/history").catch(() => ({ data: [] })),
    ]);
    return {
      repos: Array.isArray(reposRes.data) ? reposRes.data : [],
      scans: Array.isArray(historyRes.data) ? historyRes.data : [],
    };
  }, []);

  useEffect(() => {
    let active = true;
    loadData()
      .then((res) => {
        if (!active) return;
        setRepos(res.repos);
        setScans(res.scans);
      })
      .catch((err) => {
        if (!active) return;
        if (err?.response?.data?.code === "GITHUB_TOKEN_EXPIRED") {
          setTokenExpired(true);
          setError("Your GitHub connection has expired.");
        } else {
          setError(err?.response?.data?.message || "Failed to fetch repositories.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [loadData]);

  const handleRetry = async () => {
    setLoading(true);
    setError("");
    setTokenExpired(false);
    try {
      const res = await loadData();
      setRepos(res.repos);
      setScans(res.scans);
    } catch (err) {
      if (err?.response?.data?.code === "GITHUB_TOKEN_EXPIRED") {
        setTokenExpired(true);
        setError("Your GitHub connection has expired.");
      } else {
        setError(err?.response?.data?.message || "Failed to fetch repositories.");
      }
    } finally {
      setLoading(false);
    }
  };

  // Map latest scan per repository (history is ordered desc by createdAt)
  const latestScanByRepo = useMemo(() => {
    const map = new Map();
    for (const s of scans) {
      const full = s.repository?.fullName?.toLowerCase();
      const name = s.repository?.name?.toLowerCase();
      if (full && !map.has(full)) map.set(full, s);
      if (name && !map.has(name)) map.set(name, s);
    }
    return map;
  }, [scans]);

  // Enrich repos with latest scan metadata
  const enrichedRepos = useMemo(() => {
    return repos.map((r) => {
      const keyFull = r.full_name?.toLowerCase();
      const keyName = r.name?.toLowerCase();
      const latestScan =
        (keyFull && latestScanByRepo.get(keyFull)) ||
        (keyName && latestScanByRepo.get(keyName)) ||
        null;
      return {
        ...r,
        ownerLogin: r.owner?.login || user?.username || "",
        latestScan,
      };
    });
  }, [repos, latestScanByRepo, user]);

  const languages = useMemo(() => {
    const set = new Set();
    repos.forEach((r) => {
      if (r.language) set.add(r.language);
    });
    return Array.from(set).sort();
  }, [repos]);

  const filteredAndSorted = useMemo(() => {
    const q = search.trim().toLowerCase();

    const filtered = enrichedRepos.filter((r) => {
      if (q) {
        const matchesName = r.name?.toLowerCase().includes(q);
        const matchesOwner = r.ownerLogin?.toLowerCase().includes(q);
        const matchesLang = r.language?.toLowerCase().includes(q);
        if (!matchesName && !matchesOwner && !matchesLang) return false;
      }
      if (visibility === "public" && r.private) return false;
      if (visibility === "private" && !r.private) return false;
      if (scanFilter === "scanned" && !r.latestScan) return false;
      if (scanFilter === "unscanned" && r.latestScan) return false;
      if (languageFilter !== "all" && r.language !== languageFilter) return false;
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "name") return (a.name || "").localeCompare(b.name || "");
      if (sortBy === "health") {
        const ha = a.latestScan?.healthScore?.overall ?? -1;
        const hb = b.latestScan?.healthScore?.overall ?? -1;
        return hb - ha;
      }
      if (sortBy === "scanned") {
        const ta = a.latestScan?.createdAt ? new Date(a.latestScan.createdAt).getTime() : 0;
        const tb = b.latestScan?.createdAt ? new Date(b.latestScan.createdAt).getTime() : 0;
        return tb - ta;
      }
      return new Date(b.updated_at || 0).getTime() - new Date(a.updated_at || 0).getTime();
    });
  }, [enrichedRepos, search, visibility, scanFilter, languageFilter, sortBy]);

  const handleRunScan = async (e, repo) => {
    e.stopPropagation();
    const owner = repo.ownerLogin;
    if (!owner) return;
    const key = `${owner}/${repo.name}`;
    setScanningKey(key);
    try {
      const { data } = await api.post("/scan", { owner, repoName: repo.name });
      toast.success(`Started scan for ${repo.name}`);
      navigate(`/scan/${data.scanId}`);
    } catch (err) {
      if (err?.response?.data?.code === "GITHUB_TOKEN_EXPIRED") {
        setTokenExpired(true);
        setError("Your GitHub connection has expired.");
      } else {
        toast.error(err?.response?.data?.message || "Failed to initiate scan.");
      }
      setScanningKey(null);
    }
  };

  const columns = [
    {
      key: "name",
      header: "Repository",
      render: (repo) => (
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-medium text-[var(--text-primary)] truncate">
              {repo.name}
            </span>
            <Badge tone={repo.private ? "warning" : "neutral"} size="sm">
              {repo.private ? "Private" : "Public"}
            </Badge>
          </div>
          <div className="text-[11px] font-mono text-[var(--text-tertiary)] truncate mt-0.5">
            {repo.ownerLogin || "unknown"}
            {repo.language ? ` · ${repo.language}` : ""}
          </div>
        </div>
      ),
    },
    {
      key: "branch",
      header: "Default Branch",
      render: (repo) => (
        <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--text-secondary)] bg-[var(--surface-2)] border border-[var(--border-subtle)] px-2 py-0.5 rounded-[var(--radius-xs)]">
          {repo.default_branch || "main"}
        </span>
      ),
    },
    {
      key: "scanStatus",
      header: "Latest Scan",
      render: (repo) =>
        repo.latestScan ? (
          <Badge tone={statusTone(repo.latestScan.status)} dot size="sm">
            {repo.latestScan.status}
          </Badge>
        ) : (
          <span className="text-xs text-[var(--text-tertiary)]">Not scanned</span>
        ),
    },
    {
      key: "lastScanned",
      header: "Last Scanned",
      render: (repo) => (
        <span className="font-mono text-xs text-[var(--text-secondary)]">
          {repo.latestScan?.createdAt
            ? new Date(repo.latestScan.createdAt).toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })
            : "—"}
        </span>
      ),
    },
    {
      key: "health",
      header: "Health",
      align: "right",
      render: (repo) => {
        const score = repo.latestScan?.healthScore?.overall;
        if (score == null) return <span className="text-[var(--text-tertiary)]">—</span>;
        return (
          <Badge tone={scoreTone(score)} mono size="sm">
            {Math.round(score)}/100
          </Badge>
        );
      },
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (repo) => {
        const key = `${repo.ownerLogin}/${repo.name}`;
        const isScanning = scanningKey === key;
        return (
          <div className="inline-flex items-center justify-end gap-1.5">
            {repo.latestScan && (
              <Button
                size="sm"
                variant="ghost"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/scan/${repo.latestScan.id}`);
                }}
              >
                Report
              </Button>
            )}
            <Button
              size="sm"
              variant="outline"
              onClick={(e) => {
                e.stopPropagation();
                if (repo.ownerLogin) {
                  navigate(`/repositories/${repo.ownerLogin}/${repo.name}`);
                }
              }}
            >
              Details
            </Button>
            <Button
              size="sm"
              variant="primary"
              loading={isScanning}
              disabled={!repo.ownerLogin || (scanningKey !== null && !isScanning)}
              onClick={(e) => handleRunScan(e, repo)}
            >
              Scan
            </Button>
          </div>
        );
      },
    },
  ];

  const hasActiveFilters =
    search || visibility !== "all" || scanFilter !== "all" || languageFilter !== "all";

  return (
    <DashboardLayout>
      <div className="space-y-4 page-enter">
        <PageHeader
          eyebrow="Repositories"
          title="Connected Repositories"
          description="Browse synchronized GitHub repositories, inspect scan posture, and launch static + security scans."
          actions={
            <Button variant="outline" size="md" onClick={handleRetry} disabled={loading}>
              Refresh
            </Button>
          }
        />

        {!user?.githubId && !loading && !error && (
          <EmptyState
            title="GitHub account not connected"
            description="Connect your GitHub account to list and scan your repositories."
            action={
              <a
                href={`${import.meta.env.VITE_API_URL || "http://localhost:3000"}/auth/github`}
                style={{ textDecoration: "none" }}
              >
                <Button variant="primary" size="md">
                  Connect GitHub
                </Button>
              </a>
            }
          />
        )}

        {(user?.githubId || repos.length > 0 || loading) && !error && (
          <>
            <FilterBar
              left={
                <>
                  <SearchInput
                    size="sm"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    onClear={() => setSearch("")}
                    placeholder="Filter by name, owner, or language..."
                    className="w-full sm:w-64"
                  />
                  <Select
                    size="sm"
                    value={visibility}
                    onChange={(e) => setVisibility(e.target.value)}
                    options={[
                      { value: "all", label: "All visibility" },
                      { value: "public", label: "Public" },
                      { value: "private", label: "Private" },
                    ]}
                  />
                  <Select
                    size="sm"
                    value={scanFilter}
                    onChange={(e) => setScanFilter(e.target.value)}
                    options={[
                      { value: "all", label: "All scan states" },
                      { value: "scanned", label: "Scanned" },
                      { value: "unscanned", label: "Not scanned" },
                    ]}
                  />
                  {languages.length > 0 && (
                    <Select
                      size="sm"
                      value={languageFilter}
                      onChange={(e) => setLanguageFilter(e.target.value)}
                      options={[
                        { value: "all", label: "All languages" },
                        ...languages.map((lang) => ({ value: lang, label: lang })),
                      ]}
                    />
                  )}
                </>
              }
              right={
                <div className="flex items-center gap-2">
                  {hasActiveFilters && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setSearch("");
                        setVisibility("all");
                        setScanFilter("all");
                        setLanguageFilter("all");
                      }}
                    >
                      Reset
                    </Button>
                  )}
                  <Select
                    size="sm"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    options={[
                      { value: "updated", label: "Sort: Recently updated" },
                      { value: "scanned", label: "Sort: Last scanned" },
                      { value: "health", label: "Sort: Health score" },
                      { value: "name", label: "Sort: Name (A–Z)" },
                    ]}
                  />
                </div>
              }
            />

            <DataTable
              columns={columns}
              data={filteredAndSorted}
              loading={loading}
              minWidth="760px"
              onRowClick={(repo) => {
                if (repo.ownerLogin) {
                  navigate(`/repositories/${repo.ownerLogin}/${repo.name}`);
                }
              }}
              emptyState={
                <EmptyState
                  title={
                    hasActiveFilters
                      ? "No repositories match your filters"
                      : "No repositories found"
                  }
                  description={
                    hasActiveFilters
                      ? "Try clearing your search or filter selections."
                      : "Ensure your GitHub account has repositories accessible to RepoLens."
                  }
                  action={
                    hasActiveFilters ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSearch("");
                          setVisibility("all");
                          setScanFilter("all");
                          setLanguageFilter("all");
                        }}
                      >
                        Clear filters
                      </Button>
                    ) : null
                  }
                />
              }
            />
          </>
        )}

        {error && (
          <ErrorState
            title="Unable to load repositories"
            message={error}
            onRetry={!tokenExpired ? handleRetry : undefined}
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
      </div>
    </DashboardLayout>
  );
}
