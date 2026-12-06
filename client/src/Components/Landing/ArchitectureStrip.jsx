import { useRef, useEffect } from "react";
import { ensureGsap } from "../../utils/motion.js";
import usePrefersReducedMotion from "../../hooks/usePrefersReducedMotion.js";
import { SectionIndex } from "../brand/index.js";

const STACK_LAYERS = [
  {
    layer: "PARSING LAYER",
    tech: "Tree-sitter CST",
    spec: "Language-aware syntax trees for functions, branches, complexity, and module imports.",
  },
  {
    layer: "DATA & PERSISTENCE",
    tech: "Express 5 · Prisma 6 · PostgreSQL",
    spec: "Transactional scan snapshots, metrics history, dependency edges, and JWT cookie auth.",
  },
  {
    layer: "VISUALIZATION",
    tech: "ReactFlow 12 · ELK.js · d3-force",
    spec: "Multi-algorithm dependency layouts, cycle detection, and direct SVG/PNG snapshot export.",
  },
  {
    layer: "INTELLIGENCE",
    tech: "OSV Feeds · OpenRouter AI",
    spec: "Deterministic vulnerability matching separated clearly from contextual AI architectural summaries.",
  },
];

export default function ArchitectureStrip() {
  const sectionRef = useRef(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced || !sectionRef.current) return;
    const { gsap } = ensureGsap();
    const ctx = gsap.context(() => {
      gsap.from("[data-arch-row]", {
        x: -22,
        opacity: 0,
        duration: 0.55,
        stagger: 0.09,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: "[data-arch-list]",
          start: "top 84%",
          once: true,
        },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section
      id="stack"
      ref={sectionRef}
      className="w-full py-16 sm:py-24 px-4 sm:px-6 border-b border-[var(--border-default)] bg-[var(--bg-subtle)]"
    >
      <div className="max-w-[1320px] mx-auto space-y-10">
        <SectionIndex
          index="08"
          eyebrow="Technical Architecture"
          title="ENGINEERED ON VERIFIED STACK PRIMITIVES"
          description="Built end-to-end with production persistence, real AST tooling, and transparent client-server contracts."
        />

        <div
          data-arch-list
          className="divide-y divide-[var(--border-default)] border border-[var(--border-default)] rounded-[var(--radius-md)] bg-[var(--surface-1)]"
        >
          {STACK_LAYERS.map((row) => (
            <div
              key={row.layer}
              data-arch-row
              className="p-5 sm:px-6 grid grid-cols-1 md:grid-cols-12 gap-3 items-center"
            >
              <div className="md:col-span-3 font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--tertiary-accent)] font-semibold">
                {row.layer}
              </div>
              <div className="md:col-span-4 font-display text-lg font-bold text-[var(--text-primary)]">
                {row.tech}
              </div>
              <div className="md:col-span-5 font-sans text-xs sm:text-sm text-[var(--text-secondary)]">
                {row.spec}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
