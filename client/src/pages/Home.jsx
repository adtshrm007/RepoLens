import { useEffect } from "react";
import Lenis from "lenis";
import { ensureGsap } from "../utils/motion.js";
import usePrefersReducedMotion from "../hooks/usePrefersReducedMotion.js";
import Navbar from "../Components/common/Navbar";
import Hero from "../Components/Landing/Hero";
import PhilosophySection from "../Components/Landing/PhilosophySection";
import PipelineSection from "../Components/Landing/PipelineSection";
import EditorMockup from "../Components/Landing/EditorMockup";
import DependencyShowcase from "../Components/Landing/DependencyShowcase";
import SecurityShowcase from "../Components/Landing/SecurityShowcase";
import ComplexityRuler from "../Components/Landing/ComplexityRuler";
import ComparisonShowcase from "../Components/Landing/ComparisonShowcase";
import ArchitectureStrip from "../Components/Landing/ArchitectureStrip";
import CallToAction from "../Components/Landing/CallToAction";
import Footer from "../Components/Landing/Footer";
import ScrollDock from "../Components/Landing/ScrollDock";

function Home() {
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const { gsap, ScrollTrigger } = ensureGsap();
    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
    });

    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [reduced]);

  return (
    <div className="min-h-screen bg-[var(--bg-app)] text-[var(--text-primary)] selection:bg-[var(--signal)] selection:text-[var(--signal-ink)] relative overflow-x-hidden">
      <Navbar />
      <main>
        <Hero />
        <PhilosophySection />
        <PipelineSection />
        <EditorMockup />
        <DependencyShowcase />
        <SecurityShowcase />
        <ComplexityRuler />
        <ComparisonShowcase />
        <ArchitectureStrip />
        <CallToAction />
      </main>
      <Footer />
      <ScrollDock />
    </div>
  );
}

export default Home;
