import { useRef, useState, useEffect, Suspense, lazy } from "react";
import ThreeErrorBoundary from "./ThreeErrorBoundary.jsx";
import usePrefersReducedMotion from "../../hooks/usePrefersReducedMotion.js";

const ThreeCanvasHost = lazy(() => import("./ThreeCanvasHost.jsx"));

function detectWebGL() {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

export default function SceneWrapper({
  children,
  fallback,
  camera = { position: [0, 0, 5.4], fov: 42 },
  className = "",
}) {
  const hostRef = useRef(null);
  const [webglReady] = useState(detectWebGL);
  const [inView, setInView] = useState(true);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const node = hostRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]) setInView(entries[0].isIntersecting);
      },
      { rootMargin: "120px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  if (!webglReady) {
    return (
      <div ref={hostRef} className={className}>
        {fallback}
      </div>
    );
  }

  return (
    <div ref={hostRef} className={`relative ${className}`}>
      <ThreeErrorBoundary fallback={fallback}>
        <Suspense fallback={fallback}>
          <ThreeCanvasHost
            camera={camera}
            frameloop={inView && !reduced ? "always" : "demand"}
          >
            {children}
          </ThreeCanvasHost>
        </Suspense>
      </ThreeErrorBoundary>
    </div>
  );
}
