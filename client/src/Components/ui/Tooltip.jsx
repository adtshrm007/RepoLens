import { useState } from "react";

const POSITION_CLASSES = {
  top: "bottom-[calc(100%+6px)] left-1/2 -translate-x-1/2",
  bottom: "top-[calc(100%+6px)] left-1/2 -translate-x-1/2",
  left: "right-[calc(100%+6px)] top-1/2 -translate-y-1/2",
  right: "left-[calc(100%+6px)] top-1/2 -translate-y-1/2",
};

export function Tooltip({ content, side = "top", children, className = "" }) {
  const [visible, setVisible] = useState(false);

  if (!content) return children;

  return (
    <span
      className={`relative inline-flex ${className}`}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
    >
      {children}
      {visible && (
        <span
          role="tooltip"
          className={`absolute ${
            POSITION_CLASSES[side] || POSITION_CLASSES.top
          } z-[var(--z-tooltip)] px-2 py-1 text-[11px] font-medium text-[var(--text-primary)] bg-[var(--surface-elevated)] border border-[var(--border-default)] rounded-[var(--radius-xs)] whitespace-nowrap pointer-events-none`}
          style={{ boxShadow: "var(--shadow-md)" }}
        >
          {content}
        </span>
      )}
    </span>
  );
}

export default Tooltip;
