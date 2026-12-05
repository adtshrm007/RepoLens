export async function computeRadialLayout({
  nodes,
  edges,
  nodeDimensions,
  centerNodeId,
  nodeSpacing = 48,
  layerSpacing = 88,
}) {
  if (!nodes || nodes.length === 0) {
    return { positions: new Map(), groups: [] };
  }

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const adj = new Map(nodes.map((n) => [n.id, new Set()]));
  for (const e of edges) {
    if (adj.has(e.source) && adj.has(e.target)) {
      adj.get(e.source).add(e.target);
      adj.get(e.target).add(e.source);
    }
  }

  // Choose selected node as center, else highest degree node
  let rootId = centerNodeId && nodeMap.has(centerNodeId) ? centerNodeId : null;
  if (!rootId) {
    let bestDeg = -1;
    for (const n of nodes) {
      const deg = adj.get(n.id)?.size || 0;
      if (deg > bestDeg) {
        bestDeg = deg;
        rootId = n.id;
      }
    }
  }

  // BFS rings from rootId
  const distance = new Map();
  const queue = [];
  if (rootId) {
    distance.set(rootId, 0);
    queue.push(rootId);
  }

  while (queue.length > 0) {
    const cur = queue.shift();
    const d = distance.get(cur);
    for (const nbr of adj.get(cur) || []) {
      if (!distance.has(nbr)) {
        distance.set(nbr, d + 1);
        queue.push(nbr);
      }
    }
  }

  // Group nodes by hop ring; disconnected nodes go into outer ring
  const maxConnectedRing = Math.max(0, ...distance.values());
  const rings = new Map();
  for (const n of nodes) {
    const ringIdx = distance.has(n.id) ? distance.get(n.id) : maxConnectedRing + 1;
    if (!rings.has(ringIdx)) rings.set(ringIdx, []);
    rings.get(ringIdx).push(n);
  }

  const positions = new Map();
  const minRingStep = Math.max(160, nodeDimensions.width * 0.85 + layerSpacing * 1.15);
  const minArcStep = nodeDimensions.width + nodeSpacing * 0.75;

  let currentRadius = 0;
  const sortedRingKeys = Array.from(rings.keys()).sort((a, b) => a - b);

  for (const ringIdx of sortedRingKeys) {
    const ringNodes = rings.get(ringIdx).sort((a, b) => a.id.localeCompare(b.id));
    if (ringIdx === 0) {
      positions.set(ringNodes[0].id, {
        x: -nodeDimensions.width / 2,
        y: -nodeDimensions.height / 2,
      });
      continue;
    }

    const circumferenceNeeded = ringNodes.length * minArcStep;
    const radiusFromCircumference = circumferenceNeeded / (2 * Math.PI);
    currentRadius = Math.max(currentRadius + minRingStep, radiusFromCircumference);

    ringNodes.forEach((n, i) => {
      const angle = (2 * Math.PI * i) / ringNodes.length - Math.PI / 2;
      positions.set(n.id, {
        x: Math.round(Math.cos(angle) * currentRadius - nodeDimensions.width / 2),
        y: Math.round(Math.sin(angle) * currentRadius - nodeDimensions.height / 2),
      });
    });
  }

  return { positions, groups: [], centerNodeId: rootId };
}
