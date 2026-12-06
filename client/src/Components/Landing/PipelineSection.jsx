import { useRef, useEffect } from "react";
import { ensureGsap } from "../../utils/motion.js";
import usePrefersReducedMotion from "../../hooks/usePrefersReducedMotion.js";
import { SectionIndex, TechGrid } from "../brand/index.js";

const STAGES = [
  {
    code: "01",
    title: "GITHUB TREE INGESTION",
    metric: "/repos/:owner/:repo",
    detail:
      "Authenticates via GitHub OAuth to stream repository trees, metadata, and file contents without cloning clutter onto user machines.",
    tone: "var(--signal)",
  },
  {
    code: "02",
    title: "TREE-SITTER CST PARSING",
    metric: "AST · CYCLOMATIC · LOC",
    detail:
      "Parses JS, TS, JSX, TSX, and source modules into Concrete Syntax Trees to quantify function size, nesting depth, and dead code signals.",
    tone: "var(--tertiary-accent)",
  },
  {
    code: "03",
    title: "SAST & OSV SECURITY AUDIT",
    metric: "STATIC + CVE ADVISORIES",
    detail:
      "Runs deterministic SAST checks alongside OSV package vulnerability lookups, surfacing affected files and exact line references.",
    tone: "var(--secondary-accent)",
  },
  {
    code: "04",
    title: "WEIGHTED HEALTH COMPOSITE",
    metric: "35 · 35 · 20 · 10",
    detail:
      "Computes 0–100 scores across Maintainability, Security, Architecture coupling, and Documentation—persisted in PostgreSQL via Prisma 6.",
    tone: "var(--success)",
  },
];

export default function PipelineSection() {
  const sectionRef = useRef(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced || !sectionRef.current) return;
    const { gsap } = ensureGsap();
    const ctx = gsap.context(() => {
      gsap.to("[data-pipeline-bg]", {
        y: 36,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.7,
        },
      });

      gsap.from("[data-pipeline-step]", {
        y: 28,
        opacity: 0,
        duration: 0.58,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: "[data-pipeline-rail]",
          start: "top 84%",
          once: true,
        },
      });

      gsap.from("[data-pipeline-fill]", {
        scaleX: 0,
        transformOrigin: "left center",
        duration: 0.75,
        stagger: 0.12,
        ease: "power2.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: "[data-pipeline-rail]",
          start: "top 80%",
          once: true,
        },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section
      id="engine"
      ref={sectionRef}
      className="relative w-full py-16 sm:py-24 px-4 sm:px-6 border-b border-[var(--border-default)] overflow-hidden"
    >
      <div data-pipeline-bg className="absolute -inset-10 opacity-60 pointer-events-none">
        <TechGrid variant="dot" className="w-full h-full" />
      </div>

      <div className="relative z-10 max-w-[1320px] mx-auto space-y-10">
        <SectionIndex
          index="02"
          eyebrow="Deterministic Analysis Engine"
          title="FOUR STAGES FROM SOURCE TO SIGNAL"
          description="Background scan pipeline built on Express 5, Tree-sitter CST analysis, Prisma 6, and PostgreSQL."
        />

        <div
          data-pipeline-rail
          className="relative grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-px bg-[var(--border-default)] border border-[var(--border-default)] rounded-[var(--radius-md)] overflow-hidden"
        >
          {STAGES.map((stage) => (
            <div
              key={stage.code}
              data-pipeline-step
              className="p-6 bg-[var(--surface-1)] hover:bg-[var(--surface-2)] transition-colors flex flex-col justify-between gap-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span
                    className="font-mono text-xs font-bold px-2 py-0.5 rounded-[var(--radius-xs)] border border-[var(--border-default)] bg-[var(--surface-2)]"
                    style={{ color: stage.tone }}
                  >
                    STAGE {stage.code}
                  </span>
                  <span className="font-mono text-[10px] text-[var(--text-tertiary)] uppercase tracking-wider">
                    {stage.metric}
                  </span>
                </div>
                <h3 className="font-display text-lg font-bold tracking-tight text-[var(--text-primary)] mb-2 uppercase">
                  {stage.title}
                </h3>
                <p className="font-sans text-xs text-[var(--text-secondary)] leading-relaxed m-0">
                  {stage.detail}
                </p>
              </div>

              <div className="h-0.5 w-full bg-[var(--border-subtle)] overflow-hidden">
                <div
                  data-pipeline-fill
                  className="h-full w-3/5"
                  style={{ background: stage.tone }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
