import { useId } from "react";

export default function HalftoneGraphic({
  tone = "orange", // "orange" | "lime" | "violet" | "bone"
  variant = "corner", // "corner" | "band" | "cluster"
  className = "",
}) {
  const id = useId();
  const colorMap = {
    orange: "var(--secondary-accent)",
    lime: "var(--signal)",
    violet: "var(--tertiary-accent)",
    bone: "var(--text-primary)",
  };
  const fill = colorMap[tone] || colorMap.orange;

  if (variant === "band") {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none select-none overflow-hidden ${className}`}
      >
        <svg className="w-full h-full" preserveAspectRatio="none">
          <defs>
            <pattern
              id={`ht-band-${id}`}
              width="10"
              height="10"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="2.5" cy="2.5" r="1.4" fill={fill} />
              <circle cx="7.5" cy="7.5" r="0.9" fill="var(--text-tertiary)" />
            </pattern>
            <linearGradient id={`ht-fade-${id}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="white" stopOpacity="0.9" />
              <stop offset="55%" stopColor="white" stopOpacity="0.25" />
              <stop offset="100%" stopColor="white" stopOpacity="0" />
            </linearGradient>
            <mask id={`ht-mask-${id}`}>
              <rect width="100%" height="100%" fill={`url(#ht-fade-${id})`} />
            </mask>
          </defs>
          <rect
            width="100%"
            height="100%"
            fill={`url(#ht-band-${id})`}
            mask={`url(#ht-mask-${id})`}
          />
        </svg>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <svg viewBox="0 0 320 320" className="w-full h-full" fill="none">
        <defs>
          <pattern
            id={`ht-dot-${id}`}
            width="12"
            height="12"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="3" cy="3" r="2.2" fill={fill} />
            <circle cx="9" cy="9" r="1.3" fill="var(--text-primary)" fillOpacity="0.55" />
          </pattern>
          <radialGradient id={`ht-rad-${id}`} cx="25%" cy="75%" r="75%">
            <stop offset="0%" stopColor="white" stopOpacity="1" />
            <stop offset="55%" stopColor="white" stopOpacity="0.45" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </radialGradient>
          <mask id={`ht-cmask-${id}`}>
            <rect width="320" height="320" fill={`url(#ht-rad-${id})`} />
          </mask>
        </defs>
        <path
          d={
            variant === "cluster"
              ? "M40,240 C80,140 160,90 280,60 L300,300 L20,300 Z"
              : "M0,320 L0,110 C60,110 110,165 145,205 C185,180 225,130 275,115 L320,320 Z"
          }
          fill={`url(#ht-dot-${id})`}
          mask={`url(#ht-cmask-${id})`}
        />
      </svg>
    </div>
  );
}
