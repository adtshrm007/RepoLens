import { useState, useRef, useEffect } from "react";
import { ensureGsap } from "../../utils/motion.js";
import usePrefersReducedMotion from "../../hooks/usePrefersReducedMotion.js";
import { SectionIndex } from "../brand/index.js";

const PROFILES = [
  {
    id: "clean",
    label: "Modular Service",
    maintainability: 92,
    security: 88,
    architecture: 90,
    documentation: 78,
    avgFnLength: 19,
    maxNesting: 3,
    largeFiles: 0,
    deadCode: 0,
  },
  {
    id: "monolith",
    label: "Growing API",
    maintainability: 76,
    security: 72,
    architecture: 68,
    documentation: 64,
    avgFnLength: 38,
    maxNesting: 5,
    largeFiles: 3,
    deadCode: 2,
  },
  {
    id: "legacy",
    label: "Legacy Core",
    maintainability: 58,
    security: 54,
    architecture: 61,
    documentation: 45,
    avgFnLength: 62,
    maxNesting: 7,
    largeFiles: 8,
    deadCode: 6,
  },
];

export default function ComplexityRuler() {
  const [profileId, setProfileId] = useState("clean");
  const p = PROFILES.find((item) => item.id === profileId) || PROFILES[0];
  const sectionRef = useRef(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced || !sectionRef.current) return;
    const { gsap } = ensureGsap();
    const ctx = gsap.context(() => {
      gsap.from("[data-comp-tile]", {
        y: 26,
        opacity: 0,
        duration: 0.55,
        stagger: 0.09,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: "[data-comp-grid]",
          start: "top 82%",
          once: true,
        },
      });
      gsap.from("[data-comp-bar]", {
        scaleX: 0,
        transformOrigin: "left center",
        duration: 0.7,
        stagger: 0.09,
        ease: "power2.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: "[data-comp-grid]",
          start: "top 78%",
          once: true,
        },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [reduced]);

  const composite = Math.round(
    p.maintainability * 0.35 +
      p.security * 0.35 +
      p.architecture * 0.2 +
      p.documentation * 0.1
  );

  return (
    <section
      id="complexity"
      ref={sectionRef}
      className="w-full py-16 sm:py-24 px-4 sm:px-6 border-b border-[var(--border-default)] bg-[var(--bg-subtle)]"
    >
      <div className="max-w-[1320px] mx-auto space-y-10">
        <SectionIndex
          index="06"
          eyebrow="Complexity & Maintainability"
          title="TRANSPARENT DEDUCTIONS, ZERO BLACK BOXES"
          description="Inspect how Tree-sitter complexity signals directly feed the 35% maintainability weight in the RepoLens scoring formula."
        />

        <div data-comp-grid className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div
            data-comp-tile
            className="lg:col-span-5 p-6 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-1)] flex flex-col justify-between gap-6"
          >
            <div className="space-y-2">
              <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--text-tertiary)]">
                SELECT SAMPLE PROFILE
              </div>
              <div className="flex flex-wrap gap-2">
                {PROFILES.map((item) => {
                  const active = item.id === profileId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setProfileId(item.id)}
                      className={`px-3 py-1.5 rounded-[var(--radius-sm)] border font-mono text-[11px] uppercase tracking-[0.08em] cursor-pointer transition-colors ${
                        active
                          ? "bg-[var(--signal)] text-[var(--signal-ink)] border-[var(--signal)] font-bold"
                          : "bg-[var(--surface-2)] text-[var(--text-secondary)] border-[var(--border-default)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-end justify-between border-t border-[var(--border-subtle)] pt-5">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--text-tertiary)]">
                  WEIGHTED COMPOSITE
                </div>
                <div className="font-display text-5xl font-bold tracking-[-0.04em] text-[var(--text-primary)] tabular-nums leading-none mt-1">
                  {composite}
                  <span className="font-mono text-sm text-[var(--text-tertiary)] font-normal ml-1">
                    /100
                  </span>
                </div>
              </div>
              <div className="font-mono text-[10px] text-right text-[var(--text-secondary)] space-y-0.5">
                <div>35% MAINTAINABILITY</div>
                <div>35% SECURITY</div>
                <div>20% ARCH · 10% DOCS</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 p-6 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-1)] grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { label: "Avg Function Length", val: `${p.avgFnLength} LOC`, pct: Math.min(100, (p.avgFnLength / 75) * 100), color: "var(--tertiary-accent)" },
              { label: "Max Nesting Depth", val: `Depth ${p.maxNesting}`, pct: Math.min(100, (p.maxNesting / 8) * 100), color: "var(--secondary-accent)" },
              { label: "Large Files (>300 LOC)", val: `${p.largeFiles} files`, pct: Math.min(100, (p.largeFiles / 10) * 100), color: "var(--warning)" },
              { label: "Dead Code Indicators", val: `${p.deadCode} flags`, pct: Math.min(100, (p.deadCode / 8) * 100), color: "var(--signal)" },
            ].map((row) => (
              <div
                key={row.label}
                data-comp-tile
                className="p-4 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-2)] flex flex-col justify-between gap-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--text-secondary)]">
                    {row.label}
                  </span>
                  <span className="font-mono text-xs font-bold text-[var(--text-primary)]">
                    {row.val}
                  </span>
                </div>
                <div className="h-1.5 w-full bg-[var(--bg-muted)] rounded-full overflow-hidden">
                  <div
                    data-comp-bar
                    className="h-full transition-all duration-300"
                    style={{ width: `${Math.max(6, row.pct)}%`, background: row.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
