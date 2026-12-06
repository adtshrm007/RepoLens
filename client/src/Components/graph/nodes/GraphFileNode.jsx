import { memo } from "react";
import { Handle, Position } from "@xyflow/react";
import { ROLE_META, NODE_DIMENSIONS } from "../graphUtils.js";

const GraphFileNode = memo(function GraphFileNode({ data }) {
  const {
    label,
    role = "module",
    folderHint,
    fanIn = 0,
    fanOut = 0,
    isSelected = false,
    isConnected = false,
    isDimmed = false,
    isSearchMatch = false,
    isCycle = false,
    nodeSize = "md",
  } = data;

  const meta = ROLE_META[role] || ROLE_META.module;
  const dims = NODE_DIMENSIONS[nodeSize] || NODE_DIMENSIONS.md;
  const isCompact = nodeSize === "sm";

  const borderColor = isSelected
    ? "var(--signal)"
    : isSearchMatch
    ? "var(--warning)"
    : isConnected
    ? "var(--tertiary-accent)"
    : "var(--border-default)";

  return (
    <div
      style={{
        width: dims.width,
        minHeight: dims.height,
        background: isSelected ? "var(--surface-elevated)" : "var(--surface-1)",
        border: `1.5px solid ${borderColor}`,
        borderLeft: `4px solid ${meta.colorVar}`,
        borderRadius: "var(--radius-md)",
        boxShadow: isSelected
          ? "0 0 0 2px var(--accent-muted), var(--shadow-md)"
          : isSearchMatch
          ? "0 0 0 2px var(--warning-bg), var(--shadow-sm)"
          : "var(--shadow-xs)",
        opacity: isDimmed ? 0.2 : 1,
        transition: "opacity 150ms ease, border-color 150ms ease, box-shadow 150ms ease",
      }}
      className="px-2.5 py-1.5 flex flex-col justify-center gap-0.5 select-none cursor-pointer"
    >
      <Handle
        type="target"
        position={Position.Top}
        style={{
          width: 6,
          height: 6,
          background: "var(--border-strong)",
          border: "1px solid var(--surface-1)",
        }}
      />

      {/* Top row: Role tag + Filename */}
      <div className="flex items-center gap-1.5 min-w-0">
        <span
          className="font-mono text-[9px] font-semibold px-1 py-0.2 rounded-[3px] shrink-0 uppercase tracking-wider"
          style={{
            background: meta.tintVar,
            color: meta.colorVar,
          }}
        >
          {meta.short}
        </span>
        <span
          title={label}
          className="font-mono text-[11px] font-medium text-[var(--text-primary)] truncate flex-1"
        >
          {label}
        </span>
        {isCycle && (
          <span
            title="Part of a circular dependency"
            className="w-2 h-2 rounded-full bg-[var(--danger)] shrink-0"
          />
        )}
      </div>

      {/* Secondary row: folder hint & fan-in/out (shown in md & lg) */}
      {!isCompact && (
        <div className="flex items-center justify-between gap-2 text-[10px] font-mono text-[var(--text-tertiary)]">
          <span className="truncate">{folderHint || (role === "external" ? "package" : "root")}</span>
          <span className="shrink-0">
            ↓{fanIn} ↑{fanOut}
          </span>
        </div>
      )}

      <Handle
        type="source"
        position={Position.Bottom}
        style={{
          width: 6,
          height: 6,
          background: "var(--border-strong)",
          border: "1px solid var(--surface-1)",
        }}
      />
    </div>
  );
});

export default GraphFileNode;
