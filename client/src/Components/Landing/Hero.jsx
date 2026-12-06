import { lazy, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { useTheme } from "../../hooks/useTheme.js";
import { ensureGsap } from "../../utils/motion.js";
import usePrefersReducedMotion from "../../hooks/usePrefersReducedMotion.js";
import {
  TechGrid,
  HalftoneGraphic,
  SplitHeadline,
  MagneticButton,
} from "../brand/index.js";
import SceneWrapper from "../three/SceneWrapper.jsx";
import BlueprintFallback from "../three/BlueprintFallback.jsx";

const RepositorySphereScene = lazy(() =>
  import("../three/RepositorySphereScene.jsx")
);

export default function Hero() {
  const { isDark } = useTheme();
  const reduced = usePrefersReducedMotion();
  const heroRef = useRef(null);

  useEffect(() => {
    if (reduced || !heroRef.current) return;
    const { gsap } = ensureGsap();
    const ctx = gsap.context(() => {
      gsap.from("[data-hero-panel]", {
        y: 18,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: "power3.out",
        delay: 0.16,
        clearProps: "transform,opacity",
      });

      const scrollCfg = {
        trigger: heroRef.current,
        start: "top top",
        end: "bottom top",
        scrub: 0.6,
      };

      gsap.to("[data-hero-ht-left]", {
        x: -36,
        y: -70,
        ease: "none",
        scrollTrigger: scrollCfg,
      });
      gsap.to("[data-hero-ht-right]", {
        x: 32,
        y: 64,
        ease: "none",
        scrollTrigger: scrollCfg,
      });
      gsap.to("[data-hero-3d-frame]", {
        y: 48,
        scale: 0.96,
        ease: "none",
        scrollTrigger: scrollCfg,
      });
      gsap.to("[data-hero-copy]", {
        y: -26,
        ease: "none",
        scrollTrigger: scrollCfg,
      });
    }, heroRef);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section
      id="hero"
      ref={heroRef}
      className="relative w-full min-h-[calc(100vh-64px)] flex flex-col justify-between overflow-hidden border-b border-[var(--border-default)]"
    >
      <TechGrid variant="hybrid" crosshairs className="absolute inset-0 z-0" />

      <div data-hero-ht-left className="absolute -bottom-8 -left-8 w-56 h-56 sm:w-80 sm:h-80 opacity-65 z-0 pointer-events-none">
        <HalftoneGraphic tone="orange" variant="corner" className="w-full h-full" />
      </div>
      <div data-hero-ht-right className="absolute -top-8 -right-8 w-48 h-48 sm:w-72 sm:h-72 rotate-180 opacity-45 z-0 pointer-events-none">
        <HalftoneGraphic tone="violet" variant="corner" className="w-full h-full" />
      </div>

      {/* Main Asymmetric Editorial & 3D Composition */}
      <div className="relative z-10 w-full max-w-[1320px] mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-8 flex-1 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left 7 Columns */}
          <div data-hero-copy className="lg:col-span-7 flex flex-col items-start text-left">
            <div data-hero-panel className="inline-flex flex-wrap items-center gap-2.5 mb-6">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] px-2.5 py-1 rounded-[var(--radius-xs)] bg-[var(--signal)] text-[var(--signal-ink)]">
                REPOLENS // SIGNAL &amp; STRUCTURE
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] px-2.5 py-1 rounded-[var(--radius-xs)] border border-[var(--border-default)] bg-[var(--surface-1)] text-[var(--text-secondary)]">
                SEE BEYOND THE CODE.
              </span>
            </div>

            <SplitHeadline
              lines={["YOUR CODE.", "UNDER THE", "SURFACE."]}
              highlightWord="SURFACE"
              className="font-display text-5xl sm:text-6xl md:text-7xl xl:text-[5.25rem] font-bold uppercase tracking-[-0.04em] leading-[0.94] text-[var(--text-primary)] mb-6"
            />

            <p
              data-hero-panel
              className="font-sans text-sm sm:text-base text-[var(--text-secondary)] max-w-xl leading-relaxed mb-8"
            >
              Deterministic Tree-sitter CST parsing, cyclomatic complexity profiling, OSV dependency auditing, interactive ReactFlow architecture maps, and line-accurate AI explanations unified inside one engineering workstation.
            </p>

            <div
              data-hero-panel
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto"
            >
              <MagneticButton>
                <Link
                  to="/auth"
                  style={{ textDecoration: "none" }}
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-[var(--radius-sm)] bg-[var(--cta-bg)] text-[var(--cta-fg)] hover:bg-[var(--cta-hover)] font-mono text-xs font-bold uppercase tracking-[0.16em] transition-colors w-full sm:w-auto"
                >
                  <span>CONNECT GITHUB</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </MagneticButton>
              <Link
                to="/explorer"
                style={{ textDecoration: "none" }}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--surface-1)] text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-elevated)] font-mono text-xs font-semibold uppercase tracking-[0.14em] transition-colors"
              >
                INSPECT CODE EXPLORER
              </Link>
            </div>
          </div>

          {/* Right 5 Columns */}
          <div className="lg:col-span-5 relative flex flex-col items-center">
            <div
              data-hero-panel
              data-hero-3d-frame
              className="w-full h-[320px] sm:h-[400px] lg:h-[450px] relative rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--surface-1)]/70 overflow-hidden"
            >
              <SceneWrapper
                className="w-full h-full"
                camera={{ position: [0, 0, 5.2], fov: 42 }}
                fallback={<BlueprintFallback label="Repository Architecture Sphere" />}
              >
                <RepositorySphereScene isDark={isDark} />
              </SceneWrapper>

              <div className="absolute top-3 left-3 px-2.5 py-1.5 rounded-[var(--radius-xs)] border border-[var(--border-default)] bg-[var(--surface-1)]/95 font-mono text-[10px] flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--signal)] animate-pulse" />
                <span className="text-[var(--text-secondary)]">CST_ENGINE:</span>
                <span className="text-[var(--text-primary)] font-semibold">ACTIVE</span>
              </div>

              <div className="absolute bottom-3 right-3 px-2.5 py-1.5 rounded-[var(--radius-xs)] border border-[var(--border-default)] bg-[var(--surface-1)]/95 font-mono text-[10px] space-y-0.5">
                <div className="text-[var(--text-tertiary)] uppercase tracking-[0.14em]">
                  HEALTH WEIGHTS
                </div>
                <div className="text-[var(--text-primary)] font-semibold">
                  35% M · 35% S · 20% A · 10% D
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Scroll Cue */}
      <div className="relative z-10 w-full max-w-[1320px] mx-auto px-4 sm:px-6 pb-5 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--text-tertiary)]">
          INDEX 00 // SIGNAL &amp; STRUCTURE
        </div>

        <a
          href="#philosophy"
          style={{ textDecoration: "none" }}
          className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
        >
          <span>SCROLL FOR MORE</span>
          <svg
            className="w-3.5 h-3.5 text-[var(--signal)]"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m0 0l6-6m-6 6l-6-6" />
          </svg>
        </a>

        <div className="hidden sm:block font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--text-tertiary)]">
          DUAL THEME · TREE-SITTER · REACTFLOW
        </div>
      </div>
    </section>
  );
}
