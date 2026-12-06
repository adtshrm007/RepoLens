export const NODE_DIMENSIONS = {
  sm: { width: 164, height: 44 },
  md: { width: 204, height: 58 },
  lg: { width: 244, height: 72 },
};

export const ROLE_META = {
  entry: {
    key: "entry",
    label: "Entry Point",
    short: "ENTRY",
    colorVar: "var(--accent)",
    tintVar: "var(--accent-subtle)",
  },
  component: {
    key: "component",
    label: "Component",
    short: "UI",
    colorVar: "var(--info)",
    tintVar: "var(--info-bg)",
  },
  controller: {
    key: "controller",
    label: "Controller",
    short: "CTRL",
    colorVar: "var(--warning)",
    tintVar: "var(--warning-bg)",
  },
  route: {
    key: "route",
    label: "Route",
    short: "ROUTE",
    colorVar: "var(--secondary-accent)",
    tintVar: "var(--secondary-subtle)",
  },
  service: {
    key: "service",
    label: "Service",
    short: "SVC",
    colorVar: "var(--success)",
    tintVar: "var(--success-bg)",
  },
  utility: {
    key: "utility",
    label: "Utility",
    short: "UTIL",
    colorVar: "var(--tertiary-accent)",
    tintVar: "var(--tertiary-subtle)",
  },
  external: {
    key: "external",
    label: "External Package",
    short: "PKG",
    colorVar: "var(--text-tertiary)",
    tintVar: "var(--surface-elevated)",
  },
  module: {
    key: "module",
    label: "Module",
    short: "MOD",
    colorVar: "var(--text-secondary)",
    tintVar: "var(--surface-elevated)",
  },
};

const ENTRY_FILENAMES = new Set([
  "app.js", "app.jsx", "app.ts", "app.tsx",
  "main.js", "main.jsx", "main.ts", "main.tsx",
  "index.js", "index.jsx", "index.ts", "index.tsx",
  "server.js", "server.ts",
]);

export function classifyGraphNode(node) {
  if (!node) return "module";
  if (node.type === "package") return "external";

  const path = (node.path || node.label || node.id || "").toLowerCase();
  const fileName = path.split("/").pop() || "";
  const fileType = (node.fileType || "").toLowerCase();

  // Check explicit package/external heuristic only when node.type isn't explicitly 'file'
  if (node.type !== "file" && !path.includes("/") && !fileName.includes(".")) {
    return "external";
  }

  if (ENTRY_FILENAMES.has(fileName) && (path.split("/").length <= 3 || fileName.startsWith("server") || fileName.startsWith("main") || fileName.startsWith("app."))) {
    return "entry";
  }
  if (fileType.includes("controller") || path.includes("/controllers/") || fileName.includes("controller")) {
    return "controller";
  }
  if (fileType.includes("route") || path.includes("/routes/") || fileName.includes("route")) {
    return "route";
  }
  if (fileType.includes("service") || path.includes("/services/") || fileName.includes("service")) {
    return "service";
  }
  if (
    fileType.includes("util") ||
    fileType.includes("hook") ||
    fileType.includes("config") ||
    path.includes("/utils/") ||
    path.includes("/hooks/") ||
    path.includes("/helpers/") ||
    fileName.includes("util") ||
    fileName.startsWith("use")
  ) {
    return "utility";
  }
  if (
    fileType.includes("component") ||
    fileType.includes("context") ||
    path.includes("/components/") ||
    path.includes("/pages/") ||
    fileName.endsWith(".jsx") ||
    fileName.endsWith(".tsx")
  ) {
    return "component";
  }

  return "module";
}

export function getFolderKey(node) {
  if (classifyGraphNode(node) === "external") return "(external packages)";
  const p = (node.path || node.id || "").replace(/\\/g, "/");
  const idx = p.lastIndexOf("/");
  if (idx <= 0) return "(root)";
  return p.slice(0, idx);
}

export function getDisplayLabel(node) {
  const raw = node.label || node.path || node.id || "";
  return raw.split("/").pop() || raw;
}

export function buildAdjacencyIndex(nodes = [], edges = [], cycles = []) {
  const nodeMap = new Map();
  const incomingMap = new Map();
  const outgoingMap = new Map();
  const edgeMap = new Map();
  const cycleNodeIds = new Set();
  const cycleEdgeIds = new Set();

  for (const n of nodes) {
    nodeMap.set(n.id, n);
    incomingMap.set(n.id, []);
    outgoingMap.set(n.id, []);
  }

  for (const e of edges) {
    edgeMap.set(e.id, e);
    if (outgoingMap.has(e.source)) outgoingMap.get(e.source).push(e);
    if (incomingMap.has(e.target)) incomingMap.get(e.target).push(e);
  }

  for (const cycle of cycles || []) {
    for (let i = 0; i < cycle.length; i++) {
      cycleNodeIds.add(cycle[i]);
      if (i < cycle.length - 1) {
        cycleEdgeIds.add(`${cycle[i]}->${cycle[i + 1]}`);
      }
    }
  }

  return { nodeMap, incomingMap, outgoingMap, edgeMap, cycleNodeIds, cycleEdgeIds };
}

export function filterGraphData(
  rawNodes = [],
  rawEdges = [],
  { hideExternal = false, roleFilter = "all" }
) {
  const visibleNodes = rawNodes.filter((n) => {
    const role = classifyGraphNode(n);
    if (hideExternal && role === "external") return false;
    if (roleFilter !== "all" && role !== roleFilter) return false;
    return true;
  });

  const visibleIds = new Set(visibleNodes.map((n) => n.id));
  const visibleEdges = rawEdges.filter(
    (e) => visibleIds.has(e.source) && visibleIds.has(e.target)
  );

  return { visibleNodes, visibleEdges, visibleIds };
}

export function hashGraphTopology(nodes = [], edges = []) {
  // Fast deterministic string signature for layout cache keys
  let h = 2166136261;
  for (let i = 0; i < nodes.length; i++) {
    const id = nodes[i].id;
    for (let j = 0; j < id.length; j++) {
      h ^= id.charCodeAt(j);
      h = Math.imul(h, 16777619);
    }
  }
  return `${nodes.length}:${edges.length}:${(h >>> 0).toString(36)}`;
}
