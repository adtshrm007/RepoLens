import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const LAYER_NODES = [
  [0, 1.35, 0],
  [-1.05, 0.45, 0.6],
  [1.05, 0.45, 0.6],
  [0, 0.45, -1.0],
  [-1.2, -0.55, -0.4],
  [0.2, -0.55, 1.1],
  [1.2, -0.55, -0.4],
  [0, -1.45, 0],
];

const LAYER_EDGES = [
  [0, 1],
  [0, 2],
  [0, 3],
  [1, 4],
  [1, 5],
  [2, 5],
  [2, 6],
  [3, 4],
  [3, 6],
  [4, 7],
  [5, 7],
  [6, 7],
];

export default function DependencyClusterScene({ isDark = true }) {
  const clusterRef = useRef(null);

  const lineGeom = useMemo(() => {
    const pos = new Float32Array(LAYER_EDGES.length * 6);
    LAYER_EDGES.forEach(([aIdx, bIdx], i) => {
      const a = LAYER_NODES[aIdx];
      const b = LAYER_NODES[bIdx];
      pos[i * 6] = a[0];
      pos[i * 6 + 1] = a[1];
      pos[i * 6 + 2] = a[2];
      pos[i * 6 + 3] = b[0];
      pos[i * 6 + 4] = b[1];
      pos[i * 6 + 5] = b[2];
    });
    const geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return geom;
  }, []);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    if (clusterRef.current) {
      clusterRef.current.rotation.y += delta * 0.22;
    }
  });

  return (
    <group ref={clusterRef}>
      <lineSegments geometry={lineGeom}>
        <lineBasicMaterial
          color={isDark ? "#4D5246" : "#73766B"}
          transparent
          opacity={0.85}
        />
      </lineSegments>

      {LAYER_NODES.map((p, idx) => {
        const color =
          idx === 0
            ? "#D5FF45"
            : idx === 7
            ? isDark
              ? "#E47C50"
              : "#C95E32"
            : isDark
            ? "#7772B8"
            : "#5D579E";
        return (
          <mesh key={idx} position={p}>
            <boxGeometry args={[0.16, 0.16, 0.16]} />
            <meshBasicMaterial color={color} />
          </mesh>
        );
      })}
    </group>
  );
}
