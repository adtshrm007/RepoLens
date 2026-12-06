import { useEffect } from "react";
import { ensureGsap, prefersReducedMotionNow } from "../utils/motion.js";

export function useWorkspaceScrollReveal(containerRef, routeKey) {
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    // Scroll main workspace back to top on route navigation
    root.scrollTop = 0;

    if (prefersReducedMotionNow() || typeof IntersectionObserver === "undefined") {
      return;
    }

    const { gsap } = ensureGsap();
    const animatedEls = new Set();
    let batchQueue = [];
    let rafId = null;

    const flushBatch = () => {
      rafId = null;
      if (batchQueue.length === 0) return;
      const targets = batchQueue;
      batchQueue = [];
      gsap.fromTo(
        targets,
        { y: 14, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.42,
          stagger: 0.045,
          ease: "power3.out",
          clearProps: "transform,opacity",
          overwrite: "auto",
        }
      );
    };

    const observer = new IntersectionObserver(
      (entries) => {
        let added = false;
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          observer.unobserve(el);
          if (animatedEls.has(el)) return;
          animatedEls.add(el);
          batchQueue.push(el);
          added = true;
        });

        if (added && rafId == null) {
          rafId = requestAnimationFrame(flushBatch);
        }
      },
      {
        root,
        rootMargin: "0px 0px -16px 0px",
        threshold: 0.03,
      }
    );

    const observeEligible = () => {
      const nodes = root.querySelectorAll("[data-v3-reveal]");
      nodes.forEach((el) => {
        if (animatedEls.has(el) || el.closest(".react-flow")) return;
        const parentReveal = el.parentElement?.closest("[data-v3-reveal]");
        if (parentReveal && root.contains(parentReveal)) return;
        observer.observe(el);
      });
    };

    observeEligible();

    const mutationObserver = new MutationObserver(() => {
      observeEligible();
    });
    mutationObserver.observe(root, { childList: true, subtree: true });

    return () => {
      if (rafId != null) cancelAnimationFrame(rafId);
      mutationObserver.disconnect();
      observer.disconnect();
      gsap.killTweensOf(Array.from(animatedEls));
    };
  }, [containerRef, routeKey]);
}

export default useWorkspaceScrollReveal;
