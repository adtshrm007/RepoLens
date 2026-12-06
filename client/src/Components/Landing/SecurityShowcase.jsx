import { useRef, useEffect, lazy } from "react";
import { Link } from "react-router-dom";
import { useTheme } from "../../hooks/useTheme.js";
import { ensureGsap } from "../../utils/motion.js";
import usePrefersReducedMotion from "../../hooks/usePrefersReducedMotion.js";
import { SectionIndex } from "../brand/index.js";
import SceneWrapper from "../three/SceneWrapper.jsx";
import BlueprintFallback from "../three/BlueprintFallback.jsx";

const SecurityShieldScene = lazy(() =>
  import("../three/SecurityShieldScene.jsx")
);

const SAMPLE_FINDINGS = [
  {
    severity: "CRITICAL",
    toneClass: "severity-critical",
    source: "DETERMINISTIC SAST",
    title: "Dynamic code execution via unsanitized input",
    file: "src/parsers/runtimeEval.js",
    line: "L42",
  },
  {
    severity: "HIGH",
    toneClass: "severity-high",
    source: "OSV ADVISORY FEED",
    title: "Transitive dependency advisory flagged in lockfile",
    file: "package-lock.json",
    line: "PKG",
  },
  {
    severity: "MEDIUM",
    toneClass: "severity-medium",
    source: "DETERMINISTIC SAST",
    title: "Broad CORS wildcard policy detected in server entry",
    file: "server/app.js",
    line: "L19",
  },
];

export default function SecurityShowcase() {
  const { isDark } = useTheme();
  const sectionRef = useRef(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced || !sectionRef.current) return;
    const { gsap } = ensureGsap();
    const ctx = gsap.context(() => {
      gsap.from("[data-sec-shield]", {
        x: -28,
        scale: 0.94,
        opacity: 0,
        duration: 0.65,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: "[data-sec-grid]",
          start: "top 82%",
          once: true,
        },
      });

      gsap.from("[data-sec-row]", {
        x: 28,
        opacity: 0,
        duration: 0.55,
        stagger: 0.11,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: "[data-sec-grid]",
          start: "top 80%",
          once: true,
        },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section
      id="security"
      ref={sectionRef}
      className="relative w-full py-16 sm:py-24 px-4 sm:px-6 border-b border-[var(--border-default)] overflow-hidden"
    >
      <div className="max-w-[1320px] mx-auto space-y-10">
        <SectionIndex
          index="05"
          eyebrow="Security Posture & OSV"
          title="FINDINGS ISOLATED BY SOURCE AND SEVERITY"
          description="Static detection patterns and OSV advisories are tagged distinctly from AI remediation guidance—and link straight to the exact line in Code Explorer."
          rightSlot={
            <Link
              to="/security"
              style={{ textDecoration: "none" }}
              className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent)] hover:underline"
            >
              Inspect Security Posture →
            </Link>
          }
        />

        <div data-sec-grid className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div
            data-sec-shield
            className="lg:col-span-4 h-[290px] lg:h-auto min-h-[280px] rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-1)] relative overflow-hidden"
          >
            <div className="absolute top-3 left-3 z-10 font-mono text-[10px] uppercase tracking-[0.14em] px-2 py-0.5 rounded-[var(--radius-xs)] bg-[var(--secondary-subtle)] text-[var(--secondary-accent)] border border-[var(--secondary-accent)]/30">
              SAST + OSV SHIELD
            </div>
            <SceneWrapper
              className="w-full h-full"
              camera={{ position: [0, 0, 5.1], fov: 42 }}
              fallback={<BlueprintFallback label="Security Shield Lattice" />}
            >
              <SecurityShieldScene isDark={isDark} />
            </SceneWrapper>
          </div>

          <div className="lg:col-span-8 flex flex-col justify-between gap-3">
            {SAMPLE_FINDINGS.map((item) => (
              <div
                key={item.title}
                data-sec-row
                className="p-4 sm:p-5 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-1)] hover:border-[var(--border-strong)] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`font-mono text-[10px] font-bold px-1.5 py-0.5 border rounded-[var(--radius-xs)] uppercase ${item.toneClass}`}
                    >
                      {item.severity}
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--tertiary-accent)]">
                      {item.source}
                    </span>
                  </div>
                  <div className="font-sans text-sm font-medium text-[var(--text-primary)]">
                    {item.title}
                  </div>
                  <div className="font-mono text-xs text-[var(--text-tertiary)]">
                    {item.file} · {item.line}
                  </div>
                </div>

                <Link
                  to="/explorer"
                  style={{ textDecoration: "none" }}
                  className="shrink-0 font-mono text-[10px] uppercase tracking-[0.12em] px-3 py-1.5 rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--surface-2)] text-[var(--text-primary)] hover:border-[var(--border-strong)]"
                >
                  Open Line →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
