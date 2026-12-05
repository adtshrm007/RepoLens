import Navbar from "../Components/common/Navbar";
import Hero from "../Components/Landing/Hero";
import EditorMockup from "../Components/Landing/EditorMockup";
import Logos from "../Components/Landing/Logos";
import Workflow from "../Components/Landing/Workflow";
import Features from "../Components/Landing/Features";
import CallToAction from "../Components/Landing/CallToAction";
import Footer from "../Components/Landing/Footer";

function Home() {
  return (
    <div className="min-h-screen bg-[var(--bg-app)] text-[var(--text-primary)] selection:bg-[var(--accent-muted)] relative overflow-x-hidden font-mono">
      {/* Unified 48px terminal grid matching Dashboard & Auth */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          backgroundImage:
            "linear-gradient(var(--grid-line) 1px, transparent 1px), linear-gradient(90deg, var(--grid-line) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      {/* Subtle top ambient radial highlight */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[480px] pointer-events-none z-0"
        style={{
          background:
            "radial-gradient(ellipse at top, var(--accent-subtle) 0%, transparent 70%)",
        }}
      />

      <div className="relative z-10">
        <Navbar />
        <main>
          <Hero />
          <EditorMockup />
          <Logos />
          <Workflow />
          <Features />
          <CallToAction />
        </main>
        <Footer />
      </div>
    </div>
  );
}

export default Home;
