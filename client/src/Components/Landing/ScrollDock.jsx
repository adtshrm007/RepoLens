import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ensureGsap } from "../../utils/motion.js";
import usePrefersReducedMotion from "../../hooks/usePrefersReducedMotion.js";
import logo from "../../assets/RepoLensLogo.svg";

const DOCK_SECTIONS = [
  { id: "hero", label: "Index" },
  { id: "philosophy", label: "Philosophy" },
  { id: "engine", label: "Engine" },
  { id: "preview", label: "Workspace" },
  { id: "architecture", label: "Graph" },
  { id: "security", label: "Security" },
];

export default function ScrollDock() {
  const [activeId, setActiveId] = useState("hero");
  const [visible, setVisible] = useState(false);
  const progressRef = useRef(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const { ScrollTrigger, gsap } = ensureGsap();

    const triggerList = DOCK_SECTIONS.map((sec) => {
      const el = document.getElementById(sec.id);
      if (!el) return null;
      return ScrollTrigger.create({
        trigger: el,
        start: "top 55%",
        end: "bottom 55%",
        onEnter: () => setActiveId(sec.id),
        onEnterBack: () => setActiveId(sec.id),
      });
    }).filter(Boolean);

    const visibilityTrigger = ScrollTrigger.create({
      start: 220,
      onUpdate: (self) => {
        setVisible(self.scroll() > 220);
        if (!reduced && progressRef.current) {
          gsap.set(progressRef.current, { scaleX: self.progress });
        }
      },
    });

    return () => {
      visibilityTrigger.kill();
      triggerList.forEach((st) => st.kill());
    };
  }, [reduced]);

  if (!visible) return null;

  return (
    <div
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 hidden md:flex items-center gap-1.5 p-1.5 rounded-[var(--radius-lg)] bg-[#111310]/90 border border-[#34372F] text-[#F0EBDD] backdrop-blur-md shadow-[var(--shadow-overlay)] overflow-hidden"
      aria-label="Section scroll navigation"
    >
      <a
        href="#hero"
        className="w-8 h-8 rounded-[var(--radius-sm)] bg-[#181B16] border border-[#34372F] flex items-center justify-center shrink-0"
        title="Back to top"
      >
        <img src={logo} alt="RepoLens" className="w-5 h-5" />
      </a>

      <div className="flex items-center gap-1">
        {DOCK_SECTIONS.map((sec) => {
          const isActive = activeId === sec.id;
          return (
            <a
              key={sec.id}
              href={`#${sec.id}`}
              style={{ textDecoration: "none" }}
              className={`px-2.5 py-1.5 rounded-[var(--radius-sm)] font-mono text-[10px] uppercase tracking-[0.12em] border transition-colors ${
                isActive
                  ? "border-[#D5FF45] text-[#D5FF45] bg-[#1D201A]"
                  : "border-transparent text-[#B4B0A2] hover:text-[#F0EBDD] hover:bg-[#20231D]"
              }`}
            >
              {sec.label}
            </a>
          );
        })}
      </div>

      <Link
        to="/auth"
        style={{ textDecoration: "none" }}
        className="px-3.5 py-1.5 rounded-[var(--radius-sm)] bg-[#D5FF45] text-[#111310] hover:bg-[#E3FF7A] font-mono text-[10px] font-bold uppercase tracking-[0.14em] transition-colors shrink-0"
      >
        Inspect →
      </Link>

      {/* Scroll progress bar */}
      <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#242720]">
        <div
          ref={progressRef}
          className="h-full bg-[#D5FF45] origin-left"
          style={{ transform: "scaleX(0)" }}
        />
      </div>
    </div>
  );
}
