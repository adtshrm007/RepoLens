import {
  forceSimulation,
  forceLink,
  forceManyBody,
  forceCenter,
  forceCollide,
} from "d3-force";

function createSeededRng(seed = 1337) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export async function computeForceLayout({
  nodes,
  edges,
  nodeDimensions,
  nodeSpacing = 48,
  layerSpacing = 88,
}) {
  if (!nodes || nodes.length === 0) {
    return { positions: new Map(), groups: [] };
  }

  const sortedNodes = [...nodes].sort((a, b) => a.id.localeCompare(b.id));
  const nodeIds = new Set(sortedNodes.map((n) => n.id));
  const collisionRadius =
    Math.hypot(nodeDimensions.width, nodeDimensions.height) * 0.56 + nodeSpacing * 0.35;
  const linkDistance = Math.max(120, nodeDimensions.width * 0.8 + layerSpacing * 0.9);

  // Deterministic initial golden-angle spiral so runs are 100% reproducible
  const simNodes = sortedNodes.map((n, i) => {
    const angle = i * 2.399963229728653;
    const radius = 36 * Math.sqrt(i + 1);
    return {
      id: n.id,
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius,
    };
  });

  const simLinks = edges
    .filter((e) => nodeIds.has(e.source) && nodeIds.has(e.target) && e.source !== e.target)
    .map((e) => ({ source: e.source, target: e.target }));

  // Run off the synchronous click frame
  await new Promise((resolve) => setTimeout(resolve, 0));

  const simulation = forceSimulation(simNodes)
    .randomSource(createSeededRng(424242))
    .force(
      "link",
      forceLink(simLinks)
        .id((d) => d.id)
        .distance(linkDistance)
        .strength(0.35)
    )
    .force("charge", forceManyBody().strength(-Math.max(420, collisionRadius * 5.2)).distanceMax(1200))
    .force("collide", forceCollide(collisionRadius).strength(0.9).iterations(2))
    .force("center", forceCenter(0, 0))
    .stop();

  const ticks = nodes.length > 250 ? 160 : 220;
  for (let i = 0; i < ticks; i++) {
    simulation.tick();
  }

  // Normalize top-left near (0, 0)
  let minX = Infinity;
  let minY = Infinity;
  for (const n of simNodes) {
    if (n.x < minX) minX = n.x;
    if (n.y < minY) minY = n.y;
  }

  const positions = new Map();
  for (const n of simNodes) {
    positions.set(n.id, {
      x: Math.round(n.x - minX - nodeDimensions.width / 2),
      y: Math.round(n.y - minY - nodeDimensions.height / 2),
    });
  }

  return { positions, groups: [] };
}
