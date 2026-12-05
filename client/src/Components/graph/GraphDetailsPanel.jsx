import { Badge, Button } from "../ui/index.js";
import { ROLE_META, classifyGraphNode, getDisplayLabel } from "./graphUtils.js";

export default function GraphDetailsPanel({
  isOpen,
  onClose,
  selectedNode,
  incomingNodes = [],
  outgoingNodes = [],
  cycleNodeIds,
  graphSummary,
  hotspots = [],
  cycles = [],
  repoFullName,
  onSelectNode,
  onOpenCodeExplorer,
}) {
  if (!isOpen) return null;

  return (
    <aside className="w-full lg:w-[320px] max-h-[300px] lg:max-h-none shrink-0 border-t lg:border-t-0 lg:border-l border-[var(--border-default)] bg-[var(--surface-1)] flex flex-col overflow-hidden">
      <div className="px-3.5 py-2.5 border-b border-[var(--border-subtle)] bg-[var(--surface-2)] flex items-center justify-between">
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] font-semibold text-[var(--text-primary)]">
          {selectedNode ? "Node Inspector" : "Graph Overview"}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close inspector"
          className="text-[var(--text-tertiary)] hover:text-[var(--text-primary)] text-xs cursor-pointer px-1"
        >
          ✕
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3.5 space-y-4 custom-scrollbar">
        {selectedNode ? (
          (() => {
            const role = classifyGraphNode(selectedNode);
            const meta = ROLE_META[role] || ROLE_META.module;
            const inCycle = cycleNodeIds?.has(selectedNode.id);
            const metrics = selectedNode.metrics || {};
            const canExplore =
              role !== "external" &&
              repoFullName &&
              repoFullName.includes("/") &&
              !repoFullName.startsWith("local/") &&
              Boolean(selectedNode.path);

            return (
              <>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span
                      className="font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded-[var(--radius-xs)]"
                      style={{ background: meta.tintVar, color: meta.colorVar }}
                    >
                      {meta.label}
                    </span>
                    {inCycle && (
                      <Badge tone="danger" size="sm">
                        Circular Dependency
                      </Badge>
                    )}
                  </div>
                  <h3 className="font-mono text-sm font-semibold text-[var(--text-primary)] m-0 break-all">
                    {getDisplayLabel(selectedNode)}
                  </h3>
                  <div className="font-mono text-[11px] text-[var(--text-secondary)] break-all">
                    {selectedNode.path || selectedNode.id}
                  </div>
                </div>

                {canExplore && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full"
                    onClick={() => onOpenCodeExplorer(selectedNode.path)}
                  >
                    Inspect in Code Explorer →
                  </Button>
                )}

                {/* Metrics */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-2)]">
                    <div className="text-[10px] text-[var(--text-tertiary)]">Incoming (Fan-In)</div>
                    <div className="font-mono text-sm font-semibold text-[var(--info)]">
                      {selectedNode.fanIn ?? incomingNodes.length}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-2)]">
                    <div className="text-[10px] text-[var(--text-tertiary)]">Outgoing (Fan-Out)</div>
                    <div className="font-mono text-sm font-semibold text-[var(--accent)]">
                      {selectedNode.fanOut ?? outgoingNodes.length}
                    </div>
                  </div>
                  {metrics.totalLines != null && (
                    <div className="p-2.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-2)]">
                      <div className="text-[10px] text-[var(--text-tertiary)]">Lines of Code</div>
                      <div className="font-mono text-sm font-semibold text-[var(--text-primary)]">
                        {metrics.totalLines}
                      </div>
                    </div>
                  )}
                  {metrics.totalFunctions != null && (
                    <div className="p-2.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-2)]">
                      <div className="text-[10px] text-[var(--text-tertiary)]">Functions</div>
                      <div className="font-mono text-sm font-semibold text-[var(--text-primary)]">
                        {metrics.totalFunctions}
                      </div>
                    </div>
                  )}
                  {metrics.cyclomaticComplexity != null && (
                    <div className="p-2.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-2)]">
                      <div className="text-[10px] text-[var(--text-tertiary)]">Cyclomatic</div>
                      <div className="font-mono text-sm font-semibold text-[var(--text-primary)]">
                        {metrics.cyclomaticComplexity}
                      </div>
                    </div>
                  )}
                  {metrics.cognitiveComplexity != null && (
                    <div className="p-2.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-2)]">
                      <div className="text-[10px] text-[var(--text-tertiary)]">Cognitive</div>
                      <div className="font-mono text-sm font-semibold text-[var(--text-primary)]">
                        {metrics.cognitiveComplexity}
                      </div>
                    </div>
                  )}
                </div>

                {/* Incoming Dependencies */}
                <div className="space-y-1.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--info)]">
                    Incoming ({incomingNodes.length})
                  </div>
                  {incomingNodes.length === 0 ? (
                    <p className="text-xs text-[var(--text-tertiary)] m-0">
                      No modules import this node.
                    </p>
                  ) : (
                    <div className="space-y-1">
                      {incomingNodes.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => onSelectNode(n.id)}
                          className="w-full px-2.5 py-1.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-2)] hover:border-[var(--info)] text-left cursor-pointer transition-colors"
                        >
                          <div className="font-mono text-xs text-[var(--text-primary)] truncate">
                            {getDisplayLabel(n)}
                          </div>
                          <div className="font-mono text-[10px] text-[var(--text-tertiary)] truncate">
                            {n.path || n.id}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Outgoing Dependencies */}
                <div className="space-y-1.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)]">
                    Outgoing ({outgoingNodes.length})
                  </div>
                  {outgoingNodes.length === 0 ? (
                    <p className="text-xs text-[var(--text-tertiary)] m-0">
                      No outgoing imports.
                    </p>
                  ) : (
                    <div className="space-y-1">
                      {outgoingNodes.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => onSelectNode(n.id)}
                          className="w-full px-2.5 py-1.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-2)] hover:border-[var(--accent)] text-left cursor-pointer transition-colors"
                        >
                          <div className="font-mono text-xs text-[var(--text-primary)] truncate">
                            {getDisplayLabel(n)}
                          </div>
                          <div className="font-mono text-[10px] text-[var(--text-tertiary)] truncate">
                            {n.path || n.id}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </>
            );
          })()
        ) : (
          <>
            {/* Graph Summary */}
            <div className="grid grid-cols-2 gap-2">
              <div className="p-2.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-2)]">
                <div className="text-[10px] text-[var(--text-tertiary)]">Total Nodes</div>
                <div className="font-mono text-sm font-semibold text-[var(--text-primary)]">
                  {graphSummary.totalNodes}
                </div>
              </div>
              <div className="p-2.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-2)]">
                <div className="text-[10px] text-[var(--text-tertiary)]">Total Edges</div>
                <div className="font-mono text-sm font-semibold text-[var(--text-primary)]">
                  {graphSummary.totalEdges}
                </div>
              </div>
              <div className="p-2.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-2)]">
                <div className="text-[10px] text-[var(--text-tertiary)]">Max Fan-In</div>
                <div className="font-mono text-sm font-semibold text-[var(--info)]">
                  {graphSummary.maxFanIn}
                </div>
              </div>
              <div className="p-2.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-2)]">
                <div className="text-[10px] text-[var(--text-tertiary)]">Cycles</div>
                <div
                  className="font-mono text-sm font-semibold"
                  style={{
                    color: graphSummary.circularCount > 0 ? "var(--danger)" : "var(--success)",
                  }}
                >
                  {graphSummary.circularCount}
                </div>
              </div>
            </div>

            {/* Role Legend */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Node Roles
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {Object.values(ROLE_META).map((m) => (
                  <div key={m.key} className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                    <span
                      className="w-2.5 h-2.5 rounded-[2px] shrink-0"
                      style={{ background: m.colorVar }}
                    />
                    <span className="truncate">{m.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Hotspots */}
            {hotspots.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  Most Imported Hotspots
                </div>
                <div className="space-y-1">
                  {hotspots.map((h) => {
                    const id = (h.path || h.label || "").replace(/\\/g, "/");
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onSelectNode(id)}
                        className="w-full px-2.5 py-1.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-2)] hover:border-[var(--border-strong)] flex items-center justify-between gap-2 text-left cursor-pointer"
                      >
                        <span className="font-mono text-xs text-[var(--text-primary)] truncate">
                          {h.label || id}
                        </span>
                        <Badge tone="info" mono size="sm">
                          ↓{h.fanIn}
                        </Badge>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Circular Dependencies */}
            {cycles.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--danger)]">
                  Circular Dependencies ({cycles.length})
                </div>
                <div className="space-y-1.5">
                  {cycles.slice(0, 6).map((cycle, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => cycle[0] && onSelectNode(cycle[0])}
                      className="w-full p-2 rounded-[var(--radius-sm)] border border-[var(--danger-border)] bg-[var(--danger-bg)] text-left font-mono text-[11px] text-[var(--text-primary)] cursor-pointer hover:opacity-90"
                    >
                      {cycle.map((c) => c.split("/").pop()).join(" → ")}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </aside>
  );
}
