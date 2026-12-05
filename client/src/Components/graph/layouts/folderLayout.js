import { getFolderKey } from "../graphUtils.js";

let elkPromise = null;

async function getElkInstance() {
  if (!elkPromise) {
    elkPromise = import("elkjs/lib/elk.bundled.js").then(({ default: ELK }) => new ELK());
  }
  return elkPromise;
}

export async function computeFolderLayout({
  nodes,
  edges,
  nodeDimensions,
  nodeSpacing = 40,
  layerSpacing = 80,
}) {
  if (!nodes || nodes.length === 0) {
    return { positions: new Map(), groups: [] };
  }

  // Group nodes by folder path
  const folderBuckets = new Map();
  for (const n of nodes) {
    const folder = getFolderKey(n);
    if (!folderBuckets.has(folder)) folderBuckets.set(folder, []);
    folderBuckets.get(folder).push(n);
  }

  const PAD_X = 18;
  const PAD_TOP = 38;
  const PAD_BOTTOM = 18;
  const INNER_GAP_X = Math.max(20, Math.round(nodeSpacing * 0.55));
  const INNER_GAP_Y = Math.max(18, Math.round(nodeSpacing * 0.45));

  // Build folder box sizes and relative child coordinates
  const folderChildrenRel = new Map();
  const folderRects = [];
  const nodeToFolder = new Map();

  const sortedFolders = Array.from(folderBuckets.keys()).sort();

  for (const folder of sortedFolders) {
    const bucket = folderBuckets.get(folder).sort((a, b) => a.id.localeCompare(b.id));
    const cols = Math.max(1, Math.min(4, Math.ceil(Math.sqrt(bucket.length))));
    const rows = Math.ceil(bucket.length / cols);

    const width =
      PAD_X * 2 + cols * nodeDimensions.width + Math.max(0, cols - 1) * INNER_GAP_X;
    const height =
      PAD_TOP + PAD_BOTTOM + rows * nodeDimensions.height + Math.max(0, rows - 1) * INNER_GAP_Y;

    const groupId = `folder::${folder}`;
    folderRects.push({ id: groupId, label: folder, width, height, fileCount: bucket.length });

    bucket.forEach((n, idx) => {
      const c = idx % cols;
      const r = Math.floor(idx / cols);
      nodeToFolder.set(n.id, groupId);
      folderChildrenRel.set(n.id, {
        groupId,
        rx: PAD_X + c * (nodeDimensions.width + INNER_GAP_X),
        ry: PAD_TOP + r * (nodeDimensions.height + INNER_GAP_Y),
      });
    });
  }

  // Build inter-folder edges so ELK arranges folders by dependency flow
  const folderEdgeSet = new Set();
  const folderEdges = [];
  for (const e of edges) {
    const gSrc = nodeToFolder.get(e.source);
    const gTgt = nodeToFolder.get(e.target);
    if (gSrc && gTgt && gSrc !== gTgt) {
      const k = `${gSrc}=>${gTgt}`;
      if (!folderEdgeSet.has(k)) {
        folderEdgeSet.add(k);
        folderEdges.push({ id: k, sources: [gSrc], targets: [gTgt] });
      }
    }
  }

  const elk = await getElkInstance();

  const elkGraph = {
    id: "folder-root",
    layoutOptions: {
      "elk.algorithm": "layered",
      "elk.direction": "DOWN",
      "elk.edgeRouting": "UNDEFINED",
      "elk.layered.nodePlacement.strategy": "BRANDES_KOEPF",
      "elk.spacing.nodeNode": String(Math.max(40, nodeSpacing)),
      "elk.layered.spacing.nodeNodeBetweenLayers": String(Math.max(60, layerSpacing)),
      "elk.separateConnectedComponents": "true",
      "elk.spacing.componentComponent": String(Math.max(48, nodeSpacing)),
    },
    children: folderRects.map((f) => ({
      id: f.id,
      width: f.width,
      height: f.height,
    })),
    edges: folderEdges,
  };

  const layouted = await elk.layout(elkGraph);
  const groupPositions = new Map();
  for (const child of layouted.children || []) {
    groupPositions.set(child.id, { x: child.x ?? 0, y: child.y ?? 0 });
  }

  const groups = folderRects.map((f) => {
    const pos = groupPositions.get(f.id) || { x: 0, y: 0 };
    return {
      id: f.id,
      label: f.label,
      fileCount: f.fileCount,
      width: f.width,
      height: f.height,
      position: pos,
    };
  });

  // Compute relative positions inside each parent group node
  const positions = new Map();
  for (const n of nodes) {
    const rel = folderChildrenRel.get(n.id);
    positions.set(n.id, {
      x: rel.rx,
      y: rel.ry,
      parentId: rel.groupId,
    });
  }

  return { positions, groups };
}
