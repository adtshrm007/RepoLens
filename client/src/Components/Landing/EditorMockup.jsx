import { useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import logo from "../../assets/RepoLensLogo.svg";
import { ensureGsap } from "../../utils/motion.js";
import usePrefersReducedMotion from "../../hooks/usePrefersReducedMotion.js";
import { SectionIndex } from "../brand/index.js";
import { Card, CardHeader, StatCard, Badge, Button } from "../ui/index.js";
import { SeverityDonut, SeverityBars } from "../ui/SeverityChart.jsx";
import SparkLine from "../ui/SparkLine.jsx";

const HEALTH_DIMENSIONS = [
  { key: "maintainability", label: "Maintainability", weight: 35, value: 91, color: "var(--tertiary-accent)" },
  { key: "security", label: "Security", weight: 35, value: 82, color: "var(--success)" },
  { key: "architecture", label: "Architecture", weight: 20, value: 88, color: "var(--secondary-accent)" },
  { key: "documentation", label: "Documentation", weight: 10, value: 76, color: "var(--signal)" },
];

const RECENT_SCANS = [
  { name: "repolens-core", fullName: "acme/repolens-core", files: 420, date: "05 Dec 26", score: 86, tone: "success", status: "Healthy" },
  { name: "auth-gateway", fullName: "acme/auth-gateway", files: 148, date: "04 Dec 26", score: 74, tone: "warning", status: "Fair" },
  { name: "ast-parser-rs", fullName: "acme/ast-parser-rs", files: 215, date: "03 Dec 26", score: 92, tone: "success", status: "Healthy" },
  { name: "legacy-worker", fullName: "acme/legacy-worker", files: 94, date: "01 Dec 26", score: 54, tone: "danger", status: "At Risk" },
];

const SIDEBAR_ITEMS = [
  { label: "Overview", to: "/dashboard", active: true },
  { label: "Repositories", to: "/repositories", active: false },
  { label: "Scans", to: "/analysis", active: false },
  { label: "Security", to: "/security", active: false },
  { label: "Dependencies", to: "/dependencies", active: false },
  { label: "Comparison", to: "/compare", active: false },
  { label: "Settings", to: "/settings", active: false },
];

const SEVERITY_COUNTS = { CRITICAL: 1, HIGH: 1, MEDIUM: 1, LOW: 1 };
const TREND_VALUES = [72, 74, 73, 78, 81, 82, 86];

function scoreColor(score) {
  if (score >= 80) return "var(--success)";
  if (score >= 60) return "var(--warning)";
  return "var(--danger)";
}

export default function EditorMockup() {
  const sectionRef = useRef(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced || !sectionRef.current) return;
    const { gsap } = ensureGsap();
    const ctx = gsap.context(() => {
      gsap.from("[data-mockup-shell]", {
        y: 44,
        scale: 0.96,
        opacity: 0,
        duration: 0.75,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: "[data-mockup-shell]",
          start: "top 86%",
          once: true,
        },
      });

      gsap.from("[data-mockup-bar]", {
        scaleX: 0,
        transformOrigin: "left center",
        duration: 0.7,
        stagger: 0.08,
        ease: "power2.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: "[data-mockup-shell]",
          start: "top 72%",
          once: true,
        },
      });

      gsap.from("[data-mockup-kpi] > *", {
        y: 16,
        opacity: 0,
        duration: 0.48,
        stagger: 0.07,
        ease: "power2.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: "[data-mockup-kpi]",
          start: "top 82%",
          once: true,
        },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section
      id="preview"
      ref={sectionRef}
      className="w-full py-16 sm:py-24 px-4 sm:px-6 border-b border-[var(--border-default)]"
    >
      <div className="max-w-[1320px] mx-auto space-y-10">
        <SectionIndex
          index="03"
          eyebrow="Repository Intelligence Command Center"
          title="DESIGNED FOR REAL ENGINEERING WORKFLOWS"
          description="Unified workstation combining health composites, security posture, historical scan logs, and interactive repository exploration."
          rightSlot={
            <Link
              to="/dashboard"
              style={{ textDecoration: "none" }}
              className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent)] hover:underline"
            >
              Enter Live Workstation →
            </Link>
          }
        />

        <div
          data-mockup-shell
          className="w-full border border-[var(--border-default)] rounded-[var(--radius-lg)] overflow-hidden bg-[var(--bg-app)]"
          style={{ boxShadow: "var(--shadow-overlay)" }}
        >
          <div className="flex relative">
            {/* Left Sidebar Mirror */}
            <aside className="hidden lg:flex w-[224px] shrink-0 bg-[var(--surface-1)] border-r border-[var(--border-default)] flex-col">
              <div className="h-[var(--topbar-height)] px-4 flex items-center justify-between border-b border-[var(--border-subtle)]">
                <Link to="/" style={{ textDecoration: "none" }} className="flex items-center gap-2.5 min-w-0 group">
                  <img src={logo} alt="RepoLens" className="w-7 h-7 rounded-[var(--radius-sm)] shrink-0 transition-transform group-hover:scale-105" />
                  <div className="min-w-0">
                    <div className="font-display text-xs font-bold tracking-[-0.01em] uppercase text-[var(--text-primary)] leading-tight truncate">
                      REPOLENS
                    </div>
                    <div className="font-mono text-[9px] tracking-[0.18em] uppercase text-[var(--text-tertiary)] leading-tight">
                      SIGNAL // V3
                    </div>
                  </div>
                </Link>
              </div>

              <div className="px-2.5 pt-3 pb-1">
                <div className="w-full h-8 px-2.5 flex items-center justify-between rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--surface-2)] text-[var(--text-tertiary)]">
                  <span className="font-mono text-[11px]">Search...</span>
                  <kbd className="font-mono text-[10px] bg-[var(--surface-1)] border border-[var(--border-default)] px-1.5 rounded-[var(--radius-xs)]">
                    ⌘K
                  </kbd>
                </div>
              </div>

              <nav className="flex-1 px-2.5 py-2 flex flex-col gap-0.5">
                {SIDEBAR_ITEMS.map((item) => (
                  <Link
                    key={item.label}
                    to={item.to}
                    style={{ textDecoration: "none" }}
                    className={`flex items-center px-2.5 gap-2.5 h-9 rounded-[var(--radius-sm)] font-mono text-[11px] uppercase tracking-[0.08em] transition-colors border-l-2 ${
                      item.active
                        ? "bg-[var(--accent-subtle)] text-[var(--accent)] border-[var(--signal)] font-semibold"
                        : "text-[var(--text-secondary)] border-transparent hover:text-[var(--text-primary)] hover:bg-[var(--surface-elevated)]"
                    }`}
                  >
                    <span className="truncate">{item.label}</span>
                  </Link>
                ))}
              </nav>

              <div className="p-2.5 border-t border-[var(--border-subtle)]">
                <Link
                  to="/explorer"
                  style={{ textDecoration: "none" }}
                  className="flex items-center px-2.5 h-8 rounded-[var(--radius-sm)] font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-elevated)]"
                >
                  &lt;/&gt; Code Explorer
                </Link>
              </div>
            </aside>

            {/* Main Dashboard Area */}
            <div className="flex-1 flex flex-col min-w-0 relative">
              <div className="absolute inset-0 pointer-events-none bg-dot-matrix opacity-55" />

              {/* Topbar Mirror */}
              <div className="h-[var(--topbar-height)] shrink-0 bg-[var(--surface-1)] border-b border-[var(--border-default)] px-4 sm:px-6 flex items-center justify-between gap-3 relative z-10">
                <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em]">
                  <span className="text-[var(--text-tertiary)]">RepoLens</span>
                  <span className="text-[var(--text-tertiary)]">/</span>
                  <span className="text-[var(--text-primary)] font-semibold">Overview</span>
                </div>

                <Link
                  to="/dashboard"
                  style={{ textDecoration: "none" }}
                  className="h-8 px-3 rounded-[var(--radius-sm)] bg-[var(--signal)] text-[var(--signal-ink)] font-mono text-[10px] font-bold uppercase tracking-[0.14em] inline-flex items-center"
                >
                  Live App →
                </Link>
              </div>

              {/* Workspace Body */}
              <div className="p-4 sm:p-6 space-y-5 relative z-10">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-[var(--border-default)]">
                  <div>
                    <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--text-tertiary)] mb-1">
                      <span className="w-1.5 h-1.5 bg-[var(--signal)]" />
                      <span>Overview // Workstation</span>
                    </div>
                    <h3 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[var(--text-primary)] m-0">
                      Intelligence Dashboard
                    </h3>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Link to="/repositories" style={{ textDecoration: "none" }}>
                      <Button variant="outline" size="sm">Browse Repos</Button>
                    </Link>
                    <Link to="/auth" style={{ textDecoration: "none" }}>
                      <Button variant="primary" size="sm">+ Manual Analysis</Button>
                    </Link>
                  </div>
                </div>

                <div data-mockup-kpi className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <StatCard label="Repositories" value="12" sublabel="Connected codebases" />
                  <StatCard label="Scans Completed" value="48" sublabel="52 total · 1,840 files" />
                  <StatCard label="Average Health" value="86/100" sublabel="Healthy posture" tone="success" />
                  <StatCard label="Security Findings" value="4" sublabel="1 critical · 1 high" tone="orange" />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  <Card padding="md" className="lg:col-span-7 flex flex-col justify-between">
                    <CardHeader
                      title="Repository Health Breakdown"
                      description="Weighted composite across 6 recent scans"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center pt-1">
                      <div className="sm:col-span-4 flex flex-col items-start sm:border-r sm:border-[var(--border-subtle)] sm:pr-4">
                        <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-tertiary)]">
                          OVERALL COMPOSITE
                        </div>
                        <div className="font-display text-5xl font-bold tracking-[-0.04em] text-[var(--success)] tabular-nums leading-none mt-1">
                          86
                        </div>
                        <div className="font-mono text-[10px] text-[var(--text-secondary)] mt-1">
                          /100 WEIGHTED
                        </div>
                      </div>

                      <div className="sm:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {HEALTH_DIMENSIONS.map((dim) => (
                          <div
                            key={dim.key}
                            className="p-2.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-2)]"
                          >
                            <div className="flex items-center justify-between text-[11px] mb-1.5">
                              <span className="font-sans font-medium text-[var(--text-primary)]">{dim.label}</span>
                              <span className="font-mono text-[10px] text-[var(--text-tertiary)]">{dim.weight}%</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="flex-1 h-1.5 rounded-full bg-[var(--bg-muted)] overflow-hidden">
                                <div
                                  data-mockup-bar
                                  className="h-full"
                                  style={{ width: `${dim.value}%`, background: dim.color }}
                                />
                              </div>
                              <span
                                className="font-mono text-xs font-bold w-6 text-right"
                                style={{ color: scoreColor(dim.value) }}
                              >
                                {dim.value}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </Card>

                  <Card padding="md" className="lg:col-span-5 flex flex-col justify-between">
                    <CardHeader
                      title="Security Severity Distribution"
                      description="Aggregated findings across repositories"
                    />
                    <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-4 py-1">
                      <SeverityDonut data={SEVERITY_COUNTS} size={84} />
                      <div className="flex-1 w-full min-w-0">
                        <SeverityBars data={SEVERITY_COUNTS} />
                      </div>
                    </div>
                  </Card>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  <div className="lg:col-span-8 border border-[var(--border-default)] rounded-[var(--radius-lg)] bg-[var(--surface-1)] overflow-hidden">
                    <div className="overflow-x-auto custom-scrollbar">
                      <table className="w-full border-collapse text-left min-w-[440px]">
                        <thead>
                          <tr className="bg-[var(--surface-2)] border-b border-[var(--border-default)] font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--text-secondary)]">
                            <th className="py-2.5 px-4 font-semibold">Repository</th>
                            <th className="py-2.5 px-4 font-semibold text-right">Files</th>
                            <th className="py-2.5 px-4 font-semibold text-right">Scanned</th>
                            <th className="py-2.5 px-4 font-semibold text-right">Health</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--border-subtle)] text-[13px]">
                          {RECENT_SCANS.map((scan) => (
                            <tr key={scan.name} className="hover:bg-[var(--surface-elevated)]">
                              <td className="py-2.5 px-4">
                                <div className="font-sans font-medium text-[var(--text-primary)]">{scan.name}</div>
                                <div className="font-mono text-[10px] text-[var(--text-tertiary)]">{scan.fullName}</div>
                              </td>
                              <td className="py-2.5 px-4 text-right font-mono text-xs text-[var(--text-secondary)]">
                                {scan.files}
                              </td>
                              <td className="py-2.5 px-4 text-right font-mono text-xs text-[var(--text-secondary)]">
                                {scan.date}
                              </td>
                              <td className="py-2.5 px-4 text-right">
                                <div className="inline-flex items-center gap-2 justify-end">
                                  <Badge tone={scan.tone} size="sm">{scan.status}</Badge>
                                  <span className="font-mono font-bold text-[var(--text-primary)] w-6 text-right">
                                    {scan.score}
                                  </span>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="lg:col-span-4 flex flex-col gap-4">
                    <Card padding="md">
                      <CardHeader title="Repository Health Trend" description="Last 7 scans" />
                      <div className="flex items-baseline justify-between mb-2">
                        <span className="font-display text-2xl font-bold text-[var(--success)]">86</span>
                        <Badge tone="success" size="sm">+4 vs prev</Badge>
                      </div>
                      <SparkLine data={TREND_VALUES} height={46} color="var(--signal)" showDots />
                    </Card>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
