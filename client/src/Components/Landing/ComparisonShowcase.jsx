import { useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { ensureGsap } from "../../utils/motion.js";
import usePrefersReducedMotion from "../../hooks/usePrefersReducedMotion.js";
import { SectionIndex } from "../brand/index.js";

const DELTAS = [
  { metric: "OVERALL HEALTH", before: "71", after: "85", delta: "+14" },
  { metric: "SECURITY SCORE", before: "64", after: "86", delta: "+22" },
  { metric: "CRITICAL / HIGH FINDINGS", before: "7", after: "1", delta: "-6" },
  { metric: "MAX NESTING DEPTH", before: "6", after: "3", delta: "-3" },
];

export default function ComparisonShowcase() {
  const sectionRef = useRef(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced || !sectionRef.current) return;
    const { gsap } = ensureGsap();
    const ctx = gsap.context(() => {
      gsap.from("[data-cmp-card]", {
        y: 30,
        opacity: 0,
        duration: 0.58,
        stagger: 0.09,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: "[data-cmp-grid]",
          start: "top 84%",
          once: true,
        },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section
      id="comparison"
      ref={sectionRef}
      className="w-full py-16 sm:py-24 px-4 sm:px-6 border-b border-[var(--border-default)]"
    >
      <div className="max-w-[1320px] mx-auto space-y-10">
        <SectionIndex
          index="07"
          eyebrow="Historical Scan Comparison"
          title="TRACK REGRESSIONS AND RESOLUTIONS OVER TIME"
          description="Compare any two stored PostgreSQL scans side-by-side to verify complexity reductions, resolved advisories, and architecture drift."
          rightSlot={
            <Link
              to="/compare"
              style={{ textDecoration: "none" }}
              className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent)] hover:underline"
            >
              Launch Scan Comparison →
            </Link>
          }
        />

        <div data-cmp-grid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {DELTAS.map((item) => (
            <div
              key={item.metric}
              data-cmp-card
              className="p-5 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-1)] space-y-4"
            >
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-tertiary)]">
                {item.metric}
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <div className="font-mono text-sm text-[var(--text-secondary)]">
                  <span>{item.before}</span>
                  <span className="mx-2 text-[var(--text-tertiary)]">→</span>
                  <span className="font-display text-2xl font-bold text-[var(--text-primary)]">
                    {item.after}
                  </span>
                </div>
                <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-[var(--radius-xs)] bg-[var(--success-bg)] text-[var(--success)] border border-[var(--success-border)]">
                  {item.delta}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
