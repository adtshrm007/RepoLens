import { useRef, useEffect } from "react";
import { ensureGsap } from "../../utils/motion.js";
import usePrefersReducedMotion from "../../hooks/usePrefersReducedMotion.js";

export default function SplitHeadline({
  lines = [],
  className = "",
  highlightWord,
  scrollTrigger = false,
  as: Tag = "h1",
}) {
  const containerRef = useRef(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced || !containerRef.current) return;
    const { gsap } = ensureGsap();
    const ctx = gsap.context(() => {
      const words = containerRef.current.querySelectorAll("[data-split-word]");
      if (!words.length) return;
      const animConfig = {
        yPercent: 18,
        opacity: 0,
        duration: 0.72,
        stagger: 0.045,
        ease: "power3.out",
        clearProps: "transform,opacity",
      };
      if (scrollTrigger) {
        gsap.from(words, {
          ...animConfig,
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top 86%",
            once: true,
          },
        });
      } else {
        gsap.from(words, { ...animConfig, delay: 0.08 });
      }
    }, containerRef);

    return () => ctx.revert();
  }, [reduced, scrollTrigger]);

  return (
    <Tag ref={containerRef} className={className}>
      {lines.map((line, lIdx) => (
        <span key={lIdx} className="block">
          {line.split(" ").map((word, wIdx) => {
            const isHighlighted =
              highlightWord &&
              word.replace(/[^a-zA-Z]/g, "").toUpperCase() ===
                highlightWord.toUpperCase();
            return (
              <span
                key={`${lIdx}-${wIdx}`}
                className="inline-block overflow-hidden align-bottom mr-[0.26em] last:mr-0"
              >
                <span
                  data-split-word
                  className={`inline-block ${
                    isHighlighted ? "text-[var(--signal)]" : ""
                  }`}
                >
                  {word}
                </span>
              </span>
            );
          })}
        </span>
      ))}
    </Tag>
  );
}
