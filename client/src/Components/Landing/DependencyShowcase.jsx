import { useState, useRef, useEffect, lazy } from "react";
import { Link } from "react-router-dom";
import { useTheme } from "../../hooks/useTheme.js";
import { ensureGsap } from "../../utils/motion.js";
import usePrefersReducedMotion from "../../hooks/usePrefersReducedMotion.js";
import { SectionIndex } from "../brand/index.js";
import SceneWrapper from "../three/SceneWrapper.jsx";
import BlueprintFallback from "../three/BlueprintFallback.jsx";

const DependencyClusterScene = lazy(() =>
  import("../three/DependencyClusterScene.jsx")
);

const LAYOUT_MODES = [
  {
    id: "hierarchical",
    label: "ELK Hierarchical",
    tag: "TOP-TO-BOTTOM LAYERED DAG",
    summary:
      "Routes multi-layer imports via ELK.js with configurable node and layer spacing to eliminate overlapping edges.",
  },
  {
    id: "force",
    label: "Force-Directed",
    tag: "D3-FORCE MODULE CLUSTERS",
    summary:
      "Naturally clusters coupled modules with collision resolution so core subsystems separate cleanly from peripheral helpers.",
  },
  {
    id: "radial",
    label: "Radial Focus",
    tag: "CENTRAL FILE NEIGHBOURHOOD",
    summary:
      "Places any selected file at center with direct and transitive incoming/outgoing rings radiating outward.",
  },
  {
    id: "folder",
    label: "Folder Grouping",
    tag: "DIRECTORY CONTAINER BOUNDS",
    summary:
      "Aggregates files inside architectural directory frames for instant domain-boundary inspection and SVG/PNG export.",
  },
];

export default function DependencyShowcase() {
  const { isDark } = useTheme();
  const [activeLayout, setActiveLayout] = useState("hierarchical");
  const current = LAYOUT_MODES.find((l) => l.id === activeLayout) || LAYOUT_MODES[0];
  const sectionRef = useRef(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced || !sectionRef.current) return;
    const { gsap } = ensureGsap();
    const ctx = gsap.context(() => {
      gsap.from("[data-dep-left]", {
        x: -30,
        opacity: 0,
        duration: 0.65,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: "[data-dep-grid]",
          start: "top 82%",
          once: true,
        },
      });
      gsap.from("[data-dep-right]", {
        x: 30,
        opacity: 0,
        duration: 0.65,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: "[data-dep-grid]",
          start: "top 82%",
          once: true,
        },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section
      id="architecture"
      ref={sectionRef}
      className="relative w-full py-16 sm:py-24 px-4 sm:px-6 border-b border-[var(--border-default)] bg-[var(--bg-subtle)] overflow-hidden"
    >
      <div className="max-w-[1320px] mx-auto space-y-10">
        <SectionIndex
          index="04"
          eyebrow="Interactive Dependency Mapping"
          title="FOUR LAYOUT ALGORITHMS FOR LARGE GRAPHS"
          description="Powered by ReactFlow 12, ELK.js, and d3-force—complete with role filters, focus neighbourhood, cycle flags, and crisp SVG/PNG export."
          rightSlot={
            <Link
              to="/dependencies"
              style={{ textDecoration: "none" }}
              className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent)] hover:underline"
            >
              Open Dependency Workspace →
            </Link>
          }
        />

        <div data-dep-grid className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div
            data-dep-left
            className="lg:col-span-7 flex flex-col justify-between gap-5 p-6 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-1)]"
          >
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {LAYOUT_MODES.map((mode) => {
                const selected = mode.id === activeLayout;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setActiveLayout(mode.id)}
                    className={`px-3 py-2.5 rounded-[var(--radius-sm)] border font-mono text-[11px] uppercase tracking-[0.08em] text-left cursor-pointer transition-colors ${
                      selected
                        ? "bg-[var(--signal)] text-[var(--signal-ink)] border-[var(--signal)] font-bold"
                        : "bg-[var(--surface-2)] text-[var(--text-secondary)] border-[var(--border-default)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {mode.label}
                  </button>
                );
              })}
            </div>

            <div className="p-5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-2)] space-y-2">
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--tertiary-accent)] font-semibold">
                {current.tag}
              </div>
              <h3 className="font-display text-2xl font-bold text-[var(--text-primary)] m-0">
                {current.label}
              </h3>
              <p className="font-sans text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed m-0">
                {current.summary}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-2 border-t border-[var(--border-subtle)] font-mono">
              <div>
                <div className="text-[10px] text-[var(--text-tertiary)] uppercase">ROLE TAGS</div>
                <div className="text-xs text-[var(--text-primary)] font-semibold mt-0.5">
                  8 Classified Roles
                </div>
              </div>
              <div>
                <div className="text-[10px] text-[var(--text-tertiary)] uppercase">INSPECTION</div>
                <div className="text-xs text-[var(--text-primary)] font-semibold mt-0.5">
                  Cycle &amp; Fan-In/Out
                </div>
              </div>
              <div>
                <div className="text-[10px] text-[var(--text-tertiary)] uppercase">EXPORT</div>
                <div className="text-xs text-[var(--text-primary)] font-semibold mt-0.5">
                  Full Canvas SVG/PNG
                </div>
              </div>
            </div>
          </div>

          <div
            data-dep-right
            className="lg:col-span-5 h-[300px] lg:h-auto min-h-[280px] rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-1)] relative overflow-hidden"
          >
            <div className="absolute top-3 left-3 z-10 font-mono text-[10px] uppercase tracking-[0.14em] px-2 py-0.5 rounded-[var(--radius-xs)] border border-[var(--border-default)] bg-[var(--surface-2)] text-[var(--text-secondary)]">
              DAG_CLUSTER // L0–L3
            </div>
            <SceneWrapper
              className="w-full h-full"
              camera={{ position: [0, 0, 4.4], fov: 40 }}
              fallback={<BlueprintFallback label="Dependency Graph Cluster" />}
            >
              <DependencyClusterScene isDark={isDark} />
            </SceneWrapper>
          </div>
        </div>
      </div>
    </section>
  );
}
