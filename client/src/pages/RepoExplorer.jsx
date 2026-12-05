import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import DashboardLayout from "../Components/common/DashboardLayout.jsx";
import api from "../services/api.js";
import { useToast } from "../context/ToastContext.jsx";
import {
  PageHeader,
  Tabs,
  Card,
  CardHeader,
  Badge,
  Button,
  EmptyState,
  ErrorState,
  SkeletonCard,
} from "../Components/ui/index.js";

const TABS = [
  { id: "explorer", label: "Scanner" },
  { id: "techstack", label: "Tech Stack & Scripts" },
  { id: "documentation", label: "Documentation" },
];

export default function RepoExplorer() {
  const { owner, repo } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [repoInfo, setRepoInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState("");
  const [tokenExpired, setTokenExpired] = useState(false);

  const [activeTab, setActiveTab] = useState("explorer");
  const [docs, setDocs] = useState(null);
  const [docsLoading, setDocsLoading] = useState(false);
  const [docsError, setDocsError] = useState("");

  const [techStack, setTechStack] = useState(null);
  const [techStackLoading, setTechStackLoading] = useState(false);
  const [techStackError, setTechStackError] = useState("");

  const fetchRepo = useCallback(async () => {
    setLoading(true);
    setError("");
    setTokenExpired(false);
    try {
      const { data } = await api.get(`/repos/${owner}/${repo}`);
      setRepoInfo(data);
    } catch (err) {
      if (err?.response?.data?.code === "GITHUB_TOKEN_EXPIRED") {
        setTokenExpired(true);
        setError("Your GitHub connection has expired.");
      } else {
        setError(err?.response?.data?.message || "Failed to fetch repository details.");
      }
    } finally {
      setLoading(false);
    }
  }, [owner, repo]);

  useEffect(() => {
    let active = true;
    api
      .get(`/repos/${owner}/${repo}`)
      .then(({ data }) => {
        if (active) setRepoInfo(data);
      })
      .catch((err) => {
        if (!active) return;
        if (err?.response?.data?.code === "GITHUB_TOKEN_EXPIRED") {
          setTokenExpired(true);
          setError("Your GitHub connection has expired.");
        } else {
          setError(err?.response?.data?.message || "Failed to fetch repository details.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [owner, repo]);

  const handleRunAnalysis = async () => {
    setRunning(true);
    try {
      const { data } = await api.post("/scan", { owner, repoName: repo });
      toast.success(`Started repository scan for ${owner}/${repo}`);
      navigate(`/scan/${data.scanId}`);
    } catch (err) {
      if (err?.response?.data?.code === "GITHUB_TOKEN_EXPIRED") {
        setTokenExpired(true);
        setError("Your GitHub connection has expired.");
      } else {
        toast.error(err?.response?.data?.message || "Failed to start repository scan.");
      }
      setRunning(false);
    }
  };

  const loadDocumentation = useCallback(async () => {
    setDocsLoading(true);
    setDocsError("");
    try {
      const { data } = await api.post("/analysis/generate-docs", { owner, repoName: repo });
      setDocs(data.markdown);
    } catch (err) {
      if (err?.response?.data?.code === "GITHUB_TOKEN_EXPIRED") {
        setTokenExpired(true);
        setError("Your GitHub connection has expired.");
      } else {
        setDocsError(err?.response?.data?.message || "Failed to generate documentation.");
      }
    } finally {
      setDocsLoading(false);
    }
  }, [owner, repo]);

  const loadTechStack = useCallback(async () => {
    setTechStackLoading(true);
    setTechStackError("");
    try {
      const { data } = await api.get(`/repos/${owner}/${repo}/tech-stack`);
      setTechStack(data);
    } catch (err) {
      if (err?.response?.data?.code === "GITHUB_TOKEN_EXPIRED") {
        setTokenExpired(true);
        setError("Your GitHub connection has expired.");
      } else {
        setTechStackError(err?.response?.data?.message || "Failed to load tech stack.");
      }
    } finally {
      setTechStackLoading(false);
    }
  }, [owner, repo]);

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    if (tabId === "documentation" && !docs && !docsLoading) {
      loadDocumentation();
    } else if (tabId === "techstack" && !techStack && !techStackLoading) {
      loadTechStack();
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-4 page-enter">
        <PageHeader
          eyebrow={
            <Link
              to="/repositories"
              className="text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
              style={{ textDecoration: "none" }}
            >
              ← Repositories
            </Link>
          }
          title={`${owner} / ${repo}`}
          description={repoInfo?.description || "Repository details, dependency manifest, and scan runner."}
          meta={
            repoInfo && (
              <>
                {repoInfo.language && (
                  <Badge tone="accent" mono size="sm">
                    {repoInfo.language}
                  </Badge>
                )}
                <Badge tone={repoInfo.private ? "warning" : "success"} size="sm">
                  {repoInfo.private ? "Private" : "Public"}
                </Badge>
                <Badge tone="neutral" mono size="sm">
                  branch: {repoInfo.default_branch || "main"}
                </Badge>
              </>
            )
          }
          actions={
            <Button
              variant="primary"
              size="md"
              loading={running}
              disabled={loading || !!error}
              onClick={handleRunAnalysis}
            >
              {running ? "Starting Scan..." : "Scan Repository"}
            </Button>
          }
        />

        {error ? (
          <ErrorState
            title="Unable to load repository"
            message={error}
            onRetry={!tokenExpired ? fetchRepo : undefined}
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
        ) : loading ? (
          <div className="space-y-3">
            <SkeletonCard lines={3} />
            <SkeletonCard lines={4} />
          </div>
        ) : (
          <>
            <Tabs items={TABS} activeId={activeTab} onChange={handleTabChange} />

            {activeTab === "explorer" && (
              <Card padding="lg" className="flex flex-col items-center text-center py-12">
                <div className="w-12 h-12 rounded-[var(--radius-lg)] bg-[var(--accent-subtle)] text-[var(--accent)] flex items-center justify-center mb-4">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
                  </svg>
                </div>
                <h2 className="text-base font-semibold text-[var(--text-primary)] m-0">
                  Full Repository Intelligence Scan
                </h2>
                <p className="text-[13px] text-[var(--text-secondary)] max-w-lg mt-2 mb-6 leading-relaxed">
                  Analyze source files using Tree-sitter AST parsing, detect SAST &amp; dependency vulnerabilities, compute weighted health scores, and build the module dependency graph.
                </p>
                <div className="flex items-center gap-3 flex-wrap justify-center">
                  <Button
                    variant="primary"
                    size="lg"
                    loading={running}
                    onClick={handleRunAnalysis}
                  >
                    {running ? "Initializing Scan..." : "Scan Entire Repository"}
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={() => navigate("/explorer")}
                  >
                    Inspect Single File in Explorer
                  </Button>
                </div>
              </Card>
            )}

            {activeTab === "techstack" && (
              <Card padding="md">
                <CardHeader
                  title="Tech Stack & Manifests"
                  description="Dependencies and scripts extracted from package.json files"
                />
                {techStackLoading ? (
                  <SkeletonCard lines={4} />
                ) : techStackError ? (
                  <ErrorState message={techStackError} onRetry={loadTechStack} />
                ) : techStack ? (
                  <div className="space-y-6">
                    {techStack.dependencies && Object.keys(techStack.dependencies).length > 0 && (
                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--success)] mb-2.5">
                          Dependencies ({Object.keys(techStack.dependencies).length})
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          {Object.entries(techStack.dependencies).map(([name, version]) => (
                            <span
                              key={name}
                              className="px-2.5 py-1 rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--surface-2)] font-mono text-xs inline-flex items-center gap-2"
                            >
                              <span className="text-[var(--text-primary)]">{name}</span>
                              <span className="text-[var(--text-tertiary)]">{version}</span>
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {techStack.devDependencies &&
                      Object.keys(techStack.devDependencies).length > 0 && (
                        <div>
                          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--warning)] mb-2.5">
                            Dev Dependencies ({Object.keys(techStack.devDependencies).length})
                          </h3>
                          <div className="flex flex-wrap gap-2">
                            {Object.entries(techStack.devDependencies).map(([name, version]) => (
                              <span
                                key={name}
                                className="px-2.5 py-1 rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--surface-2)] font-mono text-xs inline-flex items-center gap-2"
                              >
                                <span className="text-[var(--text-primary)]">{name}</span>
                                <span className="text-[var(--text-tertiary)]">{version}</span>
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                    {techStack.scripts && Object.keys(techStack.scripts).length > 0 && (
                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--info)] mb-2.5">
                          Scripts ({Object.keys(techStack.scripts).length})
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {Object.entries(techStack.scripts).map(([name, cmd]) => (
                            <div
                              key={name}
                              className="px-3 py-2 rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--surface-2)] font-mono text-xs flex flex-col gap-0.5"
                            >
                              <span className="text-[var(--info)] font-semibold">{name}</span>
                              <span className="text-[var(--text-secondary)] truncate" title={cmd}>
                                {cmd}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {!Object.keys(techStack.dependencies || {}).length &&
                      !Object.keys(techStack.devDependencies || {}).length &&
                      !Object.keys(techStack.scripts || {}).length && (
                        <EmptyState
                          title="No package.json manifest found"
                          description="This repository does not contain a Node package.json manifest."
                        />
                      )}
                  </div>
                ) : null}
              </Card>
            )}

            {activeTab === "documentation" && (
              <Card padding="md" className="space-y-4">
                <div className="px-3.5 py-2.5 rounded-[var(--radius-md)] border border-[var(--info-border)] bg-[var(--info-bg)] text-xs text-[var(--text-primary)]">
                  Documentation is synthesized dynamically from files previously analyzed in Code Explorer for this repository.
                </div>

                {docsLoading ? (
                  <SkeletonCard lines={5} />
                ) : docsError ? (
                  <ErrorState
                    title="Documentation unavailable"
                    message={docsError}
                    onRetry={loadDocumentation}
                  />
                ) : docs ? (
                  <div className="prose-sm text-[13px] text-[var(--text-primary)] leading-relaxed space-y-2">
                    <ReactMarkdown>{docs}</ReactMarkdown>
                  </div>
                ) : null}
              </Card>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
