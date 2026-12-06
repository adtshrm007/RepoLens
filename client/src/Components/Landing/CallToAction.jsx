import { useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { ensureGsap } from "../../utils/motion.js";
import usePrefersReducedMotion from "../../hooks/usePrefersReducedMotion.js";
import { HalftoneGraphic, MagneticButton, SplitHeadline, TechGrid } from "../brand/index.js";

export default function CallToAction() {
  const sectionRef = useRef(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced || !sectionRef.current) return;
    const { gsap } = ensureGsap();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-cta-ht]",
        { scale: 0.85, rotate: 82 },
        {
          scale: 1.15,
          rotate: 102,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.8,
          },
        }
      );

      gsap.from("[data-cta-item]", {
        y: 20,
        opacity: 0,
        duration: 0.6,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 80%",
          once: true,
        },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section
      id="cta"
      ref={sectionRef}
      className="relative w-full border-b border-[var(--border-default)] overflow-hidden"
    >
      <TechGrid variant="dot" crosshairs className="absolute inset-0 opacity-70" />
      <div data-cta-ht className="absolute -bottom-10 -right-10 w-64 h-64 opacity-35 pointer-events-none">
        <HalftoneGraphic tone="lime" variant="corner" className="w-full h-full" />
      </div>

      <div className="relative z-10 max-w-[1320px] mx-auto px-4 sm:px-6 py-20 sm:py-28 flex flex-col items-start">
        <div
          data-cta-item
          className="inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.2em] px-2.5 py-1 rounded-[var(--radius-xs)] bg-[var(--signal)] text-[var(--signal-ink)] mb-6"
        >
          SEC // 09 · READY TO INSPECT
        </div>

        <SplitHeadline
          as="h2"
          scrollTrigger
          lines={["SEE BEYOND", "THE CODE."]}
          highlightWord="CODE"
          className="font-display text-4xl sm:text-6xl lg:text-7xl font-bold uppercase tracking-[-0.04em] leading-[0.96] text-[var(--text-primary)] mb-6 max-w-4xl"
        />

        <p
          data-cta-item
          className="font-sans text-sm sm:text-base text-[var(--text-secondary)] max-w-xl mb-9 leading-relaxed"
        >
          Connect your GitHub repositories to run deterministic Tree-sitter analysis, map dependency graphs, and audit security posture inside RepoLens V3.
        </p>

        <div
          data-cta-item
          className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto"
        >
          <MagneticButton>
            <Link
              to="/auth"
              style={{ textDecoration: "none" }}
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-[var(--radius-sm)] bg-[var(--cta-bg)] text-[var(--cta-fg)] hover:bg-[var(--cta-hover)] font-mono text-xs font-bold uppercase tracking-[0.16em] transition-colors w-full sm:w-auto"
            >
              START INSPECTING →
            </Link>
          </MagneticButton>
          <Link
            to="/explorer"
            style={{ textDecoration: "none" }}
            className="inline-flex items-center justify-center px-6 py-3.5 rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--surface-1)] text-[var(--text-primary)] hover:border-[var(--border-strong)] font-mono text-xs font-semibold uppercase tracking-[0.14em] transition-colors"
          >
            OPEN CODE EXPLORER
          </Link>
        </div>
      </div>
    </section>
  );
}
