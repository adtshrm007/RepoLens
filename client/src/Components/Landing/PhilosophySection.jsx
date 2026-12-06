import { useRef, useEffect } from "react";
import { ensureGsap } from "../../utils/motion.js";
import usePrefersReducedMotion from "../../hooks/usePrefersReducedMotion.js";
import { HalftoneGraphic, SplitHeadline } from "../brand/index.js";

export default function PhilosophySection() {
  const sectionRef = useRef(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced || !sectionRef.current) return;
    const { gsap } = ensureGsap();
    const ctx = gsap.context(() => {
      gsap.to("[data-phil-band]", {
        xPercent: -12,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.7,
        },
      });

      gsap.from("[data-phil-rule]", {
        scaleX: 0,
        transformOrigin: "left center",
        duration: 0.8,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 78%",
          once: true,
        },
      });

      gsap.from("[data-phil-card]", {
        y: 34,
        opacity: 0,
        duration: 0.6,
        stagger: 0.14,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: "[data-phil-grid]",
          start: "top 84%",
          once: true,
        },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section
      id="philosophy"
      ref={sectionRef}
      className="relative w-full bg-[#F0EBDD] text-[#111310] border-b border-[#34372F]/25 overflow-hidden"
    >
      <div data-phil-band className="absolute inset-y-0 right-0 w-3/5 opacity-35 pointer-events-none">
        <HalftoneGraphic tone="orange" variant="band" className="w-full h-full" />
      </div>

      <div className="relative z-10 max-w-[1320px] mx-auto px-4 sm:px-6 py-16 sm:py-24">
        <div className="flex items-center gap-3 mb-6">
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] px-2.5 py-0.5 rounded-[var(--radius-xs)] bg-[#111310] text-[#D5FF45]">
            SEC // 01
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#46493F]">
            THE REPOLENS PHILOSOPHY
          </span>
        </div>

        <SplitHeadline
          as="h2"
          scrollTrigger
          lines={["DETERMINISTIC TRUTH", "BEFORE AI COMMENTARY."]}
          className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold uppercase tracking-[-0.035em] leading-[1.0] text-[#111310] mb-10 max-w-4xl"
        />

        <div data-phil-rule className="h-px w-full bg-[#34372F]/25 mb-8" />

        <div data-phil-grid className="grid grid-cols-1 md:grid-cols-12 gap-8">
          <div data-phil-card className="md:col-span-5">
            <p className="font-sans text-base sm:text-lg font-medium text-[#111310] leading-relaxed m-0">
              Engineering teams shouldn&apos;t trust opaque black-box scores. RepoLens measures syntax trees, coupling ratios, nesting depth, and OSV vulnerability feeds deterministically first—then layers OpenRouter AI explanations clearly separated from ground truth.
            </p>
          </div>
          <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div data-phil-card className="p-5 bg-[#FAF8F2] border border-[#CFC8B6] rounded-[var(--radius-md)]">
              <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#C95E32] font-semibold mb-2">
                01.A // CST MEASUREMENT
              </div>
              <p className="font-sans text-xs text-[#46493F] leading-relaxed m-0">
                Real Tree-sitter concrete syntax trees extract functions, cyclomatic branching, max nesting depth, and exact module imports across every scanned repository file.
              </p>
            </div>
            <div data-phil-card className="p-5 bg-[#FAF8F2] border border-[#CFC8B6] rounded-[var(--radius-md)]">
              <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#5D579E] font-semibold mb-2">
                01.B // EXPLAINABLE OUTPUT
              </div>
              <p className="font-sans text-xs text-[#46493F] leading-relaxed m-0">
                Every composite health deduction is itemized down to exact rules, affected files, and line numbers—never conflating pattern matches with confirmed exploits.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
