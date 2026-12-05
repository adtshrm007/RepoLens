let elkPromise = null;

async function getElkInstance() {
  if (!elkPromise) {
    elkPromise = import("elkjs/lib/elk.bundled.js").then(({ default: ELK }) => new ELK());
  }
  return elkPromise;
}

export async function computeHierarchicalLayout({
  nodes,
  edges,
  nodeDimensions,
  nodeSpacing = 48,
  layerSpacing = 88,
  direction = "DOWN",
}) {
  if (!nodes || nodes.length === 0) {
    return { positions: new Map(), groups: [] };
  }

  const elk = await getElkInstance();
  const nodeSet = new Set(nodes.map((n) => n.id));
  const safeEdges = edges.filter((e) => nodeSet.has(e.source) && nodeSet.has(e.target));

  const elkGraph = {
    id: "root",
    layoutOptions: {
      "elk.algorithm": "layered",
      "elk.direction": direction,
      "elk.spacing.nodeNode": String(nodeSpacing),
      "elk.layered.spacing.nodeNodeBetweenLayers": String(layerSpacing),
      "elk.layered.spacing.edgeNodeBetweenLayers": String(Math.round(layerSpacing * 0.4)),
      "elk.spacing.edgeEdge": "14",
      // ReactFlow computes SmoothStep/Bezier curves directly, so skip expensive ELK orthogonal routing
      "elk.edgeRouting": "UNDEFINED",
      // BRANDES_KOEPF is linear-time and vastly faster than NETWORK_SIMPLEX on 100-500+ node graphs
      "elk.layered.nodePlacement.strategy": "BRANDES_KOEPF",
      "elk.layered.crossingMinimization.strategy": "LAYER_SWEEP",
      "elk.layered.thoroughness": nodes.length > 200 ? "3" : "5",
      "elk.separateConnectedComponents": "true",
      "elk.spacing.componentComponent": String(Math.round(nodeSpacing * 1.25)),
    },
    children: nodes.map((n) => ({
      id: n.id,
      width: nodeDimensions.width,
      height: nodeDimensions.height,
    })),
    edges: safeEdges.map((e, idx) => ({
      id: e.id || `e-${idx}`,
      sources: [e.source],
      targets: [e.target],
    })),
  };

  const layouted = await elk.layout(elkGraph);
  const positions = new Map();

  for (const child of layouted.children || []) {
    positions.set(child.id, { x: child.x ?? 0, y: child.y ?? 0 });
  }

  return { positions, groups: [] };
}
