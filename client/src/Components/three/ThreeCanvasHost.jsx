import { Canvas } from "@react-three/fiber";

export default function ThreeCanvasHost({ camera, frameloop, children }) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={camera}
      frameloop={frameloop}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      }}
      style={{ width: "100%", height: "100%", display: "block" }}
    >
      {children}
    </Canvas>
  );
}
