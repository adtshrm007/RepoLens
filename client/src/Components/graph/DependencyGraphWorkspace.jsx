import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  ReactFlow,
  ReactFlowProvider,
  MiniMap,
  Controls,
  Background,
  MarkerType,
  useNodesState,
  useEdgesState,
  useReactFlow,
  getNodesBounds,
  getViewportForBounds,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { toPng, toSvg } from "html-to-image";
import { useTheme } from "../../hooks/useTheme.js";
import { EmptyState } from "../ui/index.js";

import GraphFileNode from "./nodes/GraphFileNode.jsx";
import FolderGroupNode from "./nodes/FolderGroupNode.jsx";
import DependencyEdge from "./edges/DependencyEdge.jsx";
import GraphToolbar from "./GraphToolbar.jsx";
import GraphDetailsPanel from "./GraphDetailsPanel.jsx";

import {
  NODE_DIMENSIONS,
  classifyGraphNode,
  getDisplayLabel,
  getFolderKey,
  buildAdjacencyIndex,
  filterGraphData,
  hashGraphTopology,
} from "./graphUtils.js";
import { getCachedLayout, setCachedLayout } from "./layouts/layoutCache.js";
import { computeHierarchicalLayout } from "./layouts/hierarchicalLayout.js";
import { computeForceLayout } from "./layouts/forceLayout.js";
import { computeRadialLayout } from "./layouts/radialLayout.js";
import { computeFolderLayout } from "./layouts/folderLayout.js";

const nodeTypes = {
  fileNode: GraphFileNode,
  folderGroup: FolderGroupNode,
};

const edgeTypes = {
  depEdge: DependencyEdge,
};

function InnerGraphWorkspace({ graph, repoFullName, heightClass = "h-[640px]" }) {
  const { tokens } = useTheme();
  const navigate = useNavigate();
  const { fitView, setCenter, getNodes } = useReactFlow();

  const containerRef = useRef(null);

  // Raw graph arrays
  const rawNodes = useMemo(() => (Array.isArray(graph?.nodes) ? graph.nodes : []), [graph]);
  const rawEdges = useMemo(() => (Array.isArray(graph?.edges) ? graph.edges : []), [graph]);
  const cycles = useMemo(() => (Array.isArray(graph?.cycles) ? graph.cycles : []), [graph]);
  const hotspots = useMemo(() => (Array.isArray(graph?.hotspots) ? graph.hotspots : []), [graph]);

  // Workspace Controls State
  const [layoutMode, setLayoutMode] = useState("hierarchical");
  const [hideExternal, setHideExternal] = useState(false);
  const [roleFilter, setRoleFilter] = useState("all");
  const [showIncoming, setShowIncoming] = useState(true);
  const [showOutgoing, setShowOutgoing] = useState(true);
  const [showEdgeLabels, setShowEdgeLabels] = useState(false);
  const [nodeSpacing, setNodeSpacing] = useState(48);
  const [layerSpacing, setLayerSpacing] = useState(88);
  const [nodeSize, setNodeSize] = useState("md");

  // Search (debounced)
  const [searchInput, setSearchInput] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  useEffect(() => {
    const id = setTimeout(() => setDebouncedQuery(searchInput.trim().toLowerCase()), 140);
    return () => clearTimeout(id);
  }, [searchInput]);

  // Selection & Focus
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [focusMode, setFocusMode] = useState("none"); // "none" | "selected" | "neighbourhood"
  const [detailsOpen, setDetailsOpen] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [layoutLoading, setLayoutLoading] = useState(false);
  const [exporting, setExporting] = useState(null);

  // ReactFlow state (allows smooth dragging without re-running layout)
  const [rfNodes, setRfNodes, onNodesChange] = useNodesState([]);
  const [rfEdges, setRfEdges, onEdgesChange] = useEdgesState([]);

  // Filter nodes & edges
  const { visibleNodes, visibleEdges, visibleIds } = useMemo(
    () => filterGraphData(rawNodes, rawEdges, { hideExternal, roleFilter }),
    [rawNodes, rawEdges, hideExternal, roleFilter]
  );

  // Adjacency & cycle index
  const adjacency = useMemo(
    () => buildAdjacencyIndex(visibleNodes, visibleEdges, cycles),
    [visibleNodes, visibleEdges, cycles]
  );

  // Search matches
  const searchMatches = useMemo(() => {
    if (!debouncedQuery) return [];
    return visibleNodes.filter(
      (n) =>
        n.label?.toLowerCase().includes(debouncedQuery) ||
        n.path?.toLowerCase().includes(debouncedQuery) ||
        n.id?.toLowerCase().includes(debouncedQuery)
    );
  }, [visibleNodes, debouncedQuery]);

  const searchMatchIds = useMemo(
    () => new Set(searchMatches.map((n) => n.id)),
    [searchMatches]
  );

  // Radial center node (only used for cache key when in radial layout)
  const radialCenterId = layoutMode === "radial" ? selectedNodeId || hotspots[0]?.path || "" : "";

  // Layout calculation state (stored positions + folder groups)
  const [layoutResult, setLayoutResult] = useState({ positions: new Map(), groups: [] });

  const dimensions = NODE_DIMENSIONS[nodeSize] || NODE_DIMENSIONS.md;
  const topologyHash = useMemo(
    () => hashGraphTopology(visibleNodes, visibleEdges),
    [visibleNodes, visibleEdges]
  );

  // Async layout computation with LRU cache
  useEffect(() => {
    if (visibleNodes.length === 0) return;

    const cacheKey = `${layoutMode}:${nodeSpacing}:${layerSpacing}:${nodeSize}:${radialCenterId}:${topologyHash}`;
    const cached = getCachedLayout(cacheKey);
    if (cached) {
      Promise.resolve().then(() => setLayoutResult(cached));
      return;
    }

    let cancelled = false;

    const runLayout = async () => {
      setLayoutLoading(true);
      const args = {
        nodes: visibleNodes,
        edges: visibleEdges,
        nodeDimensions: dimensions,
        nodeSpacing,
        layerSpacing,
        centerNodeId: radialCenterId || undefined,
      };

      if (layoutMode === "force") return computeForceLayout(args);
      if (layoutMode === "radial") return computeRadialLayout(args);
      if (layoutMode === "folder") return computeFolderLayout(args);
      return computeHierarchicalLayout(args);
    };

    Promise.resolve()
      .then(runLayout)
      .then((res) => {
        if (cancelled) return;
        setCachedLayout(cacheKey, res);
        setLayoutResult(res);
        requestAnimationFrame(() => fitView({ padding: 0.16, duration: 220 }));
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLayoutLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [
    layoutMode,
    nodeSpacing,
    layerSpacing,
    nodeSize,
    dimensions,
    radialCenterId,
    topologyHash,
    visibleNodes,
    visibleEdges,
    fitView,
  ]);

  // Build ReactFlow nodes when layout changes (preserves positions; dragging works via onNodesChange)
  useEffect(() => {
    if (visibleNodes.length === 0) {
      setRfNodes([]);
      return;
    }

    const groupNodes = (layoutResult.groups || []).map((g) => ({
      id: g.id,
      type: "folderGroup",
      position: g.position,
      data: { label: g.label, fileCount: g.fileCount },
      style: { width: g.width, height: g.height, zIndex: -1 },
      selectable: false,
      draggable: true,
    }));

    const fileNodes = visibleNodes.map((n) => {
      const pos = layoutResult.positions.get(n.id) || { x: 0, y: 0 };
      const role = classifyGraphNode(n);
      const folder = getFolderKey(n);
      const incCount = adjacency.incomingMap.get(n.id)?.length ?? n.fanIn ?? 0;
      const outCount = adjacency.outgoingMap.get(n.id)?.length ?? n.fanOut ?? 0;

      return {
        id: n.id,
        type: "fileNode",
        position: { x: pos.x, y: pos.y },
        ...(pos.parentId ? { parentId: pos.parentId, extent: "parent" } : {}),
        data: {
          label: getDisplayLabel(n),
          role,
          folderHint: folder === "(root)" || folder === "(external packages)" ? "" : folder,
          fanIn: incCount,
          fanOut: outCount,
          isCycle: adjacency.cycleNodeIds.has(n.id),
          nodeSize,
          isSelected: false,
          isConnected: false,
          isDimmed: false,
          isSearchMatch: false,
        },
      };
    });

    setRfNodes([...groupNodes, ...fileNodes]);
  }, [layoutResult, visibleNodes, adjacency, nodeSize, setRfNodes]);

  // Selection/focus/filter styling update WITHOUT recalculating layout
  useEffect(() => {
    const effectiveSelected =
      selectedNodeId && visibleIds.has(selectedNodeId) ? selectedNodeId : null;

    const incomingEdges = effectiveSelected
      ? adjacency.incomingMap.get(effectiveSelected) || []
      : [];
    const outgoingEdges = effectiveSelected
      ? adjacency.outgoingMap.get(effectiveSelected) || []
      : [];

    const incomingNeighborIds = new Set(incomingEdges.map((e) => e.source));
    const outgoingNeighborIds = new Set(outgoingEdges.map((e) => e.target));

    // Neighbourhood (2-hop optional or 1-hop direct)
    const connectedIds = new Set();
    if (effectiveSelected) {
      connectedIds.add(effectiveSelected);
      if (showIncoming) incomingNeighborIds.forEach((id) => connectedIds.add(id));
      if (showOutgoing) outgoingNeighborIds.forEach((id) => connectedIds.add(id));
    }

    const shouldDimNodes =
      Boolean(effectiveSelected) &&
      (focusMode === "selected" || focusMode === "neighbourhood" || Boolean(effectiveSelected));

    setRfNodes((prev) =>
      prev.map((rfNode) => {
        if (rfNode.type === "folderGroup") return rfNode;
        const isSel = rfNode.id === effectiveSelected;
        const isConn = effectiveSelected ? connectedIds.has(rfNode.id) && !isSel : false;
        const isMatch = searchMatchIds.has(rfNode.id);
        const isDimmed =
          focusMode === "selected"
            ? Boolean(effectiveSelected) && !isSel && !(isConn && (showIncoming || showOutgoing))
            : shouldDimNodes
            ? !connectedIds.has(rfNode.id) && !isMatch
            : debouncedQuery
            ? !isMatch
            : false;

        if (
          rfNode.data.isSelected === isSel &&
          rfNode.data.isConnected === isConn &&
          rfNode.data.isDimmed === isDimmed &&
          rfNode.data.isSearchMatch === isMatch
        ) {
          return rfNode;
        }

        return {
          ...rfNode,
          data: {
            ...rfNode.data,
            isSelected: isSel,
            isConnected: isConn,
            isDimmed,
            isSearchMatch: isMatch,
          },
        };
      })
    );

    const routing = layoutMode === "force" || layoutMode === "radial" ? "bezier" : "smoothstep";

    const nextEdges = visibleEdges
      .filter((e) => {
        if (!effectiveSelected) return true;
        if (e.target === effectiveSelected && !showIncoming) return false;
        if (e.source === effectiveSelected && !showOutgoing) return false;
        if (focusMode === "selected") {
          return e.source === effectiveSelected || e.target === effectiveSelected;
        }
        if (focusMode === "neighbourhood") {
          return connectedIds.has(e.source) && connectedIds.has(e.target);
        }
        return true;
      })
      .map((e) => {
        const isOut = effectiveSelected && e.source === effectiveSelected;
        const isIn = effectiveSelected && e.target === effectiveSelected;
        const isCycle = adjacency.cycleEdgeIds.has(e.id);
        let relation = "default";
        if (effectiveSelected) {
          if (isOut) relation = "outgoing";
          else if (isIn) relation = "incoming";
          else relation = "dimmed";
        }

        const markerColor =
          relation === "outgoing"
            ? isCycle
              ? tokens.danger
              : tokens.accent
            : relation === "incoming"
            ? isCycle
              ? tokens.danger
              : tokens.info
            : isCycle
            ? tokens.danger
            : tokens.muted;

        return {
          id: e.id,
          source: e.source,
          target: e.target,
          type: "depEdge",
          animated: relation === "outgoing" || relation === "incoming",
          markerEnd: {
            type: MarkerType.ArrowClosed,
            width: 14,
            height: 14,
            color: markerColor,
          },
          data: {
            relation,
            showLabel: showEdgeLabels,
            edgeTypeLabel: e.type || "import",
            isCycle,
            routing,
          },
        };
      });

    setRfEdges(nextEdges);
  }, [
    selectedNodeId,
    visibleIds,
    visibleEdges,
    adjacency,
    focusMode,
    showIncoming,
    showOutgoing,
    showEdgeLabels,
    searchMatchIds,
    debouncedQuery,
    layoutMode,
    tokens,
    setRfNodes,
    setRfEdges,
  ]);

  // Navigate canvas smoothly to a node (used by Search & Details Panel links)
  const focusAndCenterNode = useCallback(
    (nodeId) => {
      setSelectedNodeId(nodeId);
      setDetailsOpen(true);

      const allRf = getNodes();
      const target = allRf.find((n) => n.id === nodeId);
      if (target) {
        let absX = target.position.x;
        let absY = target.position.y;
        if (target.parentId) {
          const parent = allRf.find((p) => p.id === target.parentId);
          if (parent) {
            absX += parent.position.x;
            absY += parent.position.y;
          }
        }
        setCenter(
          absX + dimensions.width / 2,
          absY + dimensions.height / 2,
          { zoom: 1.15, duration: 350 }
        );
      }
    },
    [getNodes, setCenter, dimensions]
  );

  // Fullscreen management (Fullscreen API with CSS fallback)
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const handleToggleFullscreen = async () => {
    if (!document.fullscreenElement && containerRef.current?.requestFullscreen) {
      try {
        await containerRef.current.requestFullscreen();
        return;
      } catch {
        // fallback to CSS fullscreen
      }
    } else if (document.fullscreenElement && document.exitFullscreen) {
      await document.exitFullscreen().catch(() => {});
      return;
    }
    setIsFullscreen((v) => !v);
  };

  // Export complete visible graph (SVG / PNG)
  const exportGraph = async (format) => {
    const viewportEl = containerRef.current?.querySelector(".react-flow__viewport");
    const flowNodes = getNodes().filter((n) => n.type !== "folderGroup");
    if (!viewportEl || flowNodes.length === 0) return;

    setExporting(format);
    try {
      const bounds = getNodesBounds(getNodes());
      const padding = 64;
      const imageWidth = Math.max(1200, Math.ceil(bounds.width + padding * 2));
      const imageHeight = Math.max(800, Math.ceil(bounds.height + padding * 2));
      const viewport = getViewportForBounds(bounds, imageWidth, imageHeight, 0.1, 2, 0.08);

      const opts = {
        backgroundColor: tokens.bg,
        width: imageWidth,
        height: imageHeight,
        style: {
          width: `${imageWidth}px`,
          height: `${imageHeight}px`,
          transform: `translate(${viewport.x}px, ${viewport.y}px) scale(${viewport.zoom})`,
        },
      };

      const dataUrl =
        format === "svg" ? await toSvg(viewportEl, opts) : await toPng(viewportEl, opts);
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `repolens-dependency-graph.${format}`;
      a.click();
    } catch {
      // ignore export errors
    } finally {
      setExporting(null);
    }
  };

  // Details panel data for selected node
  const selectedNode = useMemo(
    () => (selectedNodeId ? adjacency.nodeMap.get(selectedNodeId) || null : null),
    [selectedNodeId, adjacency]
  );

  const incomingNodes = useMemo(() => {
    if (!selectedNodeId) return [];
    const edgesIn = adjacency.incomingMap.get(selectedNodeId) || [];
    return edgesIn.map((e) => adjacency.nodeMap.get(e.source)).filter(Boolean);
  }, [selectedNodeId, adjacency]);

  const outgoingNodes = useMemo(() => {
    if (!selectedNodeId) return [];
    const edgesOut = adjacency.outgoingMap.get(selectedNodeId) || [];
    return edgesOut.map((e) => adjacency.nodeMap.get(e.target)).filter(Boolean);
  }, [selectedNodeId, adjacency]);

  const graphSummary = useMemo(
    () => ({
      totalNodes: graph?.metrics?.totalNodes ?? rawNodes.length,
      totalEdges: graph?.metrics?.totalEdges ?? rawEdges.length,
      circularCount: graph?.metrics?.circularCount ?? cycles.length,
      maxFanIn:
        graph?.metrics?.maxFanIn ??
        rawNodes.reduce((m, n) => Math.max(m, n.fanIn || 0), 0),
    }),
    [graph, rawNodes, rawEdges.length, cycles.length]
  );

  if (rawNodes.length === 0) {
    return (
      <EmptyState
        title="No dependency graph available"
        description="This scan did not extract any module import relationships."
      />
    );
  }

  return (
    <div
      ref={containerRef}
      className={`flex flex-col border border-[var(--border-default)] rounded-[var(--radius-lg)] bg-[var(--surface-1)] overflow-hidden ${
        isFullscreen
          ? "fixed inset-0 z-[var(--z-modal)] rounded-none h-screen"
          : heightClass
      }`}
    >
      <GraphToolbar
        searchQuery={searchInput}
        onSearchChange={setSearchInput}
        searchMatches={searchMatches}
        onSelectSearchResult={focusAndCenterNode}
        layoutMode={layoutMode}
        onLayoutChange={setLayoutMode}
        hideExternal={hideExternal}
        onToggleHideExternal={() => setHideExternal((v) => !v)}
        roleFilter={roleFilter}
        onRoleFilterChange={setRoleFilter}
        showIncoming={showIncoming}
        onToggleShowIncoming={() => setShowIncoming((v) => !v)}
        showOutgoing={showOutgoing}
        onToggleShowOutgoing={() => setShowOutgoing((v) => !v)}
        showEdgeLabels={showEdgeLabels}
        onToggleEdgeLabels={() => setShowEdgeLabels((v) => !v)}
        nodeSpacing={nodeSpacing}
        onNodeSpacingChange={setNodeSpacing}
        layerSpacing={layerSpacing}
        onLayerSpacingChange={setLayerSpacing}
        nodeSize={nodeSize}
        onNodeSizeChange={setNodeSize}
        selectedNodeId={selectedNodeId}
        focusMode={focusMode}
        onSetFocusMode={setFocusMode}
        onClearSelection={() => {
          setSelectedNodeId(null);
          setFocusMode("none");
        }}
        onFitView={() => fitView({ padding: 0.16, duration: 260 })}
        onExportSVG={() => exportGraph("svg")}
        onExportPNG={() => exportGraph("png")}
        exporting={exporting}
        isFullscreen={isFullscreen}
        onToggleFullscreen={handleToggleFullscreen}
        detailsOpen={detailsOpen}
        onToggleDetails={() => setDetailsOpen((v) => !v)}
        statsText={`${visibleNodes.length} nodes · ${rfEdges.length} edges`}
      />

      {/* Main Split: Canvas + Collapsible Details Panel */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden relative">
        <div
          className="flex-1 relative min-h-[380px] overscroll-contain"
          style={{ background: tokens.bg }}
        >
          {layoutLoading && (
            <div className="absolute top-3 left-3 z-20 px-2.5 py-1 rounded-[var(--radius-sm)] bg-[var(--surface-1)] border border-[var(--border-default)] font-mono text-[11px] text-[var(--accent)]">
              Computing {layoutMode} layout...
            </div>
          )}

          <ReactFlow
            nodes={rfNodes}
            edges={rfEdges}
            nodeTypes={nodeTypes}
            edgeTypes={edgeTypes}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onNodeClick={(_, node) => {
              if (node.type === "folderGroup") return;
              setSelectedNodeId((prev) => (prev === node.id ? null : node.id));
              setDetailsOpen(true);
            }}
            onPaneClick={() => {
              setSelectedNodeId(null);
              setFocusMode("none");
            }}
            minZoom={0.08}
            maxZoom={2.5}
            zoomOnScroll
            zoomOnPinch
            panOnDrag
            preventScrolling
            fitView
          >
            <Background color={tokens.grid} gap={22} size={1} />
            <Controls
              style={{
                background: tokens.surface,
                border: `1px solid ${tokens.border}`,
                color: tokens.text,
              }}
            />
            <MiniMap
              pannable
              zoomable
              nodeStrokeColor={(n) =>
                n.id === selectedNodeId ? tokens.accent : tokens.border
              }
              nodeColor={(n) =>
                n.type === "folderGroup"
                  ? "transparent"
                  : n.id === selectedNodeId
                  ? tokens.accent
                  : tokens.elevated
              }
              maskColor={tokens.isDark ? "rgba(0, 0, 0, 0.42)" : "rgba(16, 17, 22, 0.12)"}
              style={{
                background: tokens.surface,
                border: `1px solid ${tokens.border}`,
              }}
            />
          </ReactFlow>
        </div>

        <GraphDetailsPanel
          isOpen={detailsOpen}
          onClose={() => setDetailsOpen(false)}
          selectedNode={selectedNode}
          incomingNodes={incomingNodes}
          outgoingNodes={outgoingNodes}
          cycleNodeIds={adjacency.cycleNodeIds}
          graphSummary={graphSummary}
          hotspots={hotspots}
          cycles={cycles}
          repoFullName={repoFullName}
          onSelectNode={focusAndCenterNode}
          onOpenCodeExplorer={(filePath) => {
            if (!repoFullName || !repoFullName.includes("/")) return;
            const [owner, repo] = repoFullName.split("/");
            navigate(`/explorer?${new URLSearchParams({ owner, repo, file: filePath }).toString()}`);
          }}
        />
      </div>
    </div>
  );
}

export default function DependencyGraphWorkspace(props) {
  return (
    <ReactFlowProvider>
      <InnerGraphWorkspace {...props} />
    </ReactFlowProvider>
  );
}
