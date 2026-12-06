import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const MODULE_COUNT = 22;
const PARTICLE_COUNT = 28;

function generateRepositoryTopology() {
  const nodes = [];
  const goldenRatio = (1 + Math.sqrt(5)) / 2;

  for (let i = 0; i < MODULE_COUNT; i++) {
    const t = (i + 0.5) / MODULE_COUNT;
    const inclination = Math.acos(1 - 2 * t);
    const azimuth = (2 * Math.PI * i) / goldenRatio;
    const radius = i % 5 === 0 ? 1.15 : i % 2 === 0 ? 1.78 : 2.12;
    nodes.push([
      radius * Math.sin(inclination) * Math.cos(azimuth),
      radius * Math.sin(inclination) * Math.sin(azimuth),
      radius * Math.cos(inclination),
    ]);
  }

  const edges = [];
  for (let i = 0; i < MODULE_COUNT; i++) {
    for (let j = i + 1; j < MODULE_COUNT; j++) {
      const a = nodes[i];
      const b = nodes[j];
      const dx = a[0] - b[0];
      const dy = a[1] - b[1];
      const dz = a[2] - b[2];
      const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (dist < 1.95 && edges.length < 44) {
        edges.push([a, b]);
      }
    }
  }

  return { nodes, edges };
}

const TOPOLOGY = generateRepositoryTopology();

export default function RepositorySphereScene({ isDark = true }) {
  const rootRef = useRef(null);
  const particlesRef = useRef(null);

  const geometries = useMemo(() => {
    const positions = new Float32Array(TOPOLOGY.edges.length * 6);
    TOPOLOGY.edges.forEach(([a, b], idx) => {
      positions[idx * 6] = a[0];
      positions[idx * 6 + 1] = a[1];
      positions[idx * 6 + 2] = a[2];
      positions[idx * 6 + 3] = b[0];
      positions[idx * 6 + 4] = b[1];
      positions[idx * 6 + 5] = b[2];
    });
    const lineGeom = new THREE.BufferGeometry();
    lineGeom.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    const icoOuter = new THREE.IcosahedronGeometry(2.15, 1);
    const wireframeGeom = new THREE.EdgesGeometry(icoOuter);
    icoOuter.dispose();

    const octInner = new THREE.OctahedronGeometry(0.95, 0);
    const innerRingGeom = new THREE.EdgesGeometry(octInner);
    octInner.dispose();

    const particlePositions = new Float32Array(PARTICLE_COUNT * 3);
    const particleEdgeIndices = [];
    const particleOffsets = [];
    const particleSpeeds = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particleEdgeIndices.push(i % TOPOLOGY.edges.length);
      particleOffsets.push((i / PARTICLE_COUNT) % 1);
      particleSpeeds.push(0.22 + (i % 5) * 0.05);
    }
    const particleGeom = new THREE.BufferGeometry();
    particleGeom.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));

    return {
      lineGeom,
      wireframeGeom,
      innerRingGeom,
      particleGeom,
      particleEdgeIndices,
      particleOffsets,
      particleSpeeds,
    };
  }, []);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const group = rootRef.current;
    if (group) {
      const targetRotY = state.pointer.x * 0.35;
      const targetRotX = -state.pointer.y * 0.25;
      group.rotation.y += delta * 0.16 + (targetRotY - group.rotation.y) * 0.015;
      group.rotation.x += (targetRotX - group.rotation.x) * 0.03;
    }

    const pts = particlesRef.current;
    if (pts && TOPOLOGY.edges.length > 0) {
      const attr = pts.geometry.attributes.position;
      const t = state.clock.elapsedTime;
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const edge = TOPOLOGY.edges[geometries.particleEdgeIndices[i]];
        const prog = (geometries.particleOffsets[i] + t * geometries.particleSpeeds[i]) % 1;
        const a = edge[0];
        const b = edge[1];
        attr.array[i * 3] = a[0] + (b[0] - a[0]) * prog;
        attr.array[i * 3 + 1] = a[1] + (b[1] - a[1]) * prog;
        attr.array[i * 3 + 2] = a[2] + (b[2] - a[2]) * prog;
      }
      attr.needsUpdate = true;
    }
  });

  const frameColor = isDark ? "#34372F" : "#73766B";
  const edgeColor = isDark ? "#7772B8" : "#5D579E";
  const nodePrimary = isDark ? "#F0EBDD" : "#111310";
  const signalColor = "#D5FF45";
  const orangeColor = isDark ? "#E47C50" : "#C95E32";

  return (
    <group ref={rootRef}>
      <ambientLight intensity={0.7} />
      <pointLight position={[5, 5, 5]} intensity={1.2} color="#F0EBDD" />

      <lineSegments geometry={geometries.wireframeGeom}>
        <lineBasicMaterial color={frameColor} transparent opacity={0.55} />
      </lineSegments>

      <lineSegments geometry={geometries.innerRingGeom} rotation={[0.4, 0.2, 0.1]}>
        <lineBasicMaterial color={orangeColor} transparent opacity={0.75} />
      </lineSegments>

      <lineSegments geometry={geometries.lineGeom}>
        <lineBasicMaterial color={edgeColor} transparent opacity={isDark ? 0.55 : 0.65} />
      </lineSegments>

      {TOPOLOGY.nodes.map((pos, idx) => {
        const isEntry = idx % 5 === 0;
        const isHotspot = idx % 7 === 0 && !isEntry;
        const nodeColor = isEntry
          ? signalColor
          : isHotspot
          ? orangeColor
          : idx % 3 === 0
          ? edgeColor
          : nodePrimary;
        const scale = isEntry ? 0.085 : isHotspot ? 0.075 : 0.055;

        return (
          <mesh key={idx} position={pos}>
            <octahedronGeometry args={[scale, 0]} />
            <meshBasicMaterial color={nodeColor} />
          </mesh>
        );
      })}

      <points ref={particlesRef} geometry={geometries.particleGeom}>
        <pointsMaterial
          color={signalColor}
          size={0.075}
          sizeAttenuation
          transparent
          opacity={0.95}
        />
      </points>
    </group>
  );
}
