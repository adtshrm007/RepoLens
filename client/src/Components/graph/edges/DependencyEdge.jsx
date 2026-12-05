import { memo } from "react";
import {
  BaseEdge,
  EdgeLabelRenderer,
  getBezierPath,
  getSmoothStepPath,
} from "@xyflow/react";

const DependencyEdge = memo(function DependencyEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  markerEnd,
  data = {},
}) {
  const {
    relation = "default", // "default" | "incoming" | "outgoing" | "dimmed"
    showLabel = false,
    edgeTypeLabel = "",
    isCycle = false,
    routing = "smoothstep",
  } = data;

  const [edgePath, labelX, labelY] =
    routing === "bezier"
      ? getBezierPath({ sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition })
      : getSmoothStepPath({
          sourceX,
          sourceY,
          targetX,
          targetY,
          sourcePosition,
          targetPosition,
          borderRadius: 8,
        });

  let stroke = "var(--border-strong)";
  let strokeWidth = 1.2;
  let opacity = 0.55;

  if (relation === "outgoing") {
    stroke = isCycle ? "var(--danger)" : "var(--accent)";
    strokeWidth = 2;
    opacity = 0.95;
  } else if (relation === "incoming") {
    stroke = isCycle ? "var(--danger)" : "var(--info)";
    strokeWidth = 2;
    opacity = 0.95;
  } else if (relation === "dimmed") {
    stroke = "var(--border-default)";
    strokeWidth = 1;
    opacity = 0.1;
  } else if (isCycle) {
    stroke = "var(--danger)";
    strokeWidth = 1.4;
    opacity = 0.65;
  }

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        markerEnd={markerEnd}
        style={{
          stroke,
          strokeWidth,
          opacity,
          transition: "opacity 150ms ease, stroke 150ms ease",
        }}
      />
      {showLabel && edgeTypeLabel && relation !== "dimmed" && (
        <EdgeLabelRenderer>
          <div
            style={{
              position: "absolute",
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
              pointerEvents: "none",
              opacity: relation === "default" ? 0.75 : 1,
            }}
            className="px-1.5 py-0.2 rounded-[var(--radius-xs)] bg-[var(--surface-1)] border border-[var(--border-default)] font-mono text-[9px] text-[var(--text-secondary)]"
          >
            {edgeTypeLabel}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
});

export default DependencyEdge;
