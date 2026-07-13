"use client";

import { Float } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";

export function FloatingRings({ reducedMotion = false }: { reducedMotion?: boolean }) {
  const groupRef = useRef<Group>(null);

  useFrame(({ clock }) => {
    if (!groupRef.current || reducedMotion) {
      return;
    }

    const elapsed = clock.getElapsedTime();
    groupRef.current.rotation.y = Math.sin(elapsed * 0.18) * 0.16;
    groupRef.current.rotation.z = Math.sin(elapsed * 0.14) * 0.06;
  });

  return (
    <Float speed={0.7} rotationIntensity={0.12} floatIntensity={0.28} floatingRange={[-0.05, 0.08]}>
      <group ref={groupRef} position={[3.72, 1.34, -2.2]} rotation={[0.45, -0.44, -0.18]} scale={0.82}>
        <mesh position={[-0.34, 0, 0]} rotation={[Math.PI / 2.15, 0.1, 0]}>
          <torusGeometry args={[0.54, 0.055, 24, 96]} />
          <meshStandardMaterial color="#d7b98c" metalness={0.88} roughness={0.31} />
        </mesh>
        <mesh position={[0.34, 0.02, 0.08]} rotation={[Math.PI / 2.08, -0.12, 0.22]}>
          <torusGeometry args={[0.54, 0.055, 24, 96]} />
          <meshStandardMaterial color="#b9955b" metalness={0.9} roughness={0.28} />
        </mesh>
      </group>
    </Float>
  );
}
