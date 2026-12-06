import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export default function SecurityShieldScene({ isDark = true }) {
  const shieldRef = useRef(null);
  const ringRef = useRef(null);

  const outerEdges = useMemo(() => {
    const ico = new THREE.OctahedronGeometry(1.72, 1);
    const edges = new THREE.EdgesGeometry(ico);
    ico.dispose();
    return edges;
  }, []);

  const innerCore = useMemo(() => {
    const oct = new THREE.OctahedronGeometry(0.88, 0);
    const edges = new THREE.EdgesGeometry(oct);
    oct.dispose();
    return edges;
  }, []);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    if (shieldRef.current) {
      shieldRef.current.rotation.y += delta * 0.25;
      shieldRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.4) * 0.08;
    }
    if (ringRef.current) {
      ringRef.current.rotation.x += delta * 0.2;
      ringRef.current.rotation.y -= delta * 0.14;
    }
  });

  return (
    <group>
      <group ref={shieldRef}>
        <lineSegments geometry={outerEdges}>
          <lineBasicMaterial
            color={isDark ? "#7772B8" : "#5D579E"}
            transparent
            opacity={0.75}
          />
        </lineSegments>
        <lineSegments geometry={innerCore}>
          <lineBasicMaterial color="#D5FF45" transparent opacity={0.9} />
        </lineSegments>
      </group>

      <mesh ref={ringRef} rotation={[Math.PI / 3, 0, 0]}>
        <torusGeometry args={[2.05, 0.015, 8, 48]} />
        <meshBasicMaterial color={isDark ? "#E47C50" : "#C95E32"} />
      </mesh>
    </group>
  );
}
