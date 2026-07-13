"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
import { CornerAccents } from "./CornerAccents";
import { FloatingRings } from "./FloatingRings";
import { GoldenParticles } from "./GoldenParticles";
import { useReducedMotionSafe } from "./useReducedMotionSafe";

export default function HeroWeddingScene() {
  const { shouldReduceMotion, webGLAvailable } = useReducedMotionSafe();

  if (!webGLAvailable) {
    return null;
  }

  return (
    <Canvas
      camera={{ position: [0, 0, 5.2], fov: 42 }}
      dpr={[1, 1.35]}
      gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
      performance={{ min: 0.5 }}
    >
      <Suspense fallback={null}>
        <ambientLight intensity={1.45} />
        <directionalLight position={[3, 4, 4]} intensity={1.18} color="#ffe6bd" />
        <pointLight position={[-2.8, 1.8, 2.4]} intensity={0.6} color="#d7b98c" />
        <CornerAccents reducedMotion={shouldReduceMotion} />
        <FloatingRings reducedMotion={shouldReduceMotion} />
        <GoldenParticles reducedMotion={shouldReduceMotion} />
      </Suspense>
    </Canvas>
  );
}
