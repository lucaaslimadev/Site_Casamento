"use client";

import { Float, Sparkles } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import type { Group } from "three";

type AccentClusterProps = {
  position: [number, number, number];
  mirror?: boolean;
  reducedMotion?: boolean;
};

function AccentCluster({ position, mirror = false, reducedMotion = false }: AccentClusterProps) {
  const ref = useRef<Group>(null);
  const petals = useMemo(
    () =>
      Array.from({ length: 7 }, (_, index) => ({
        x: (mirror ? -1 : 1) * (-0.48 + index * 0.16),
        y: -0.28 + (index % 4) * 0.18,
        z: -0.18 - index * 0.025,
        r: index * 0.42
      })),
    [mirror]
  );

  useFrame(({ clock }) => {
    if (!ref.current || reducedMotion) {
      return;
    }

    const elapsed = clock.getElapsedTime();
    ref.current.rotation.z = Math.sin(elapsed * 0.2 + position[0]) * 0.055;
    ref.current.position.y = position[1] + Math.sin(elapsed * 0.24 + position[0]) * 0.045;
  });

  return (
    <Float speed={0.85} rotationIntensity={0.16} floatIntensity={0.32}>
      <group ref={ref} position={position} scale={mirror ? [-1, 1, 1] : [1, 1, 1]}>
        <mesh position={[0, 0, 0]} rotation={[0.85, 0.2, 0.35]}>
          <torusGeometry args={[0.24, 0.026, 18, 58]} />
          <meshStandardMaterial color="#d7b98c" metalness={0.86} roughness={0.34} />
        </mesh>
        <mesh position={[0.34, 0.12, -0.1]} rotation={[0.78, -0.2, -0.42]}>
          <torusGeometry args={[0.18, 0.021, 18, 54]} />
          <meshStandardMaterial color="#b9955b" metalness={0.9} roughness={0.3} />
        </mesh>

        <mesh position={[-0.28, 0.34, -0.05]} rotation={[0.4, 0.22, 0.18]}>
          <octahedronGeometry args={[0.12, 0]} />
          <meshStandardMaterial color="#f4dfbb" metalness={0.5} roughness={0.22} transparent opacity={0.86} />
        </mesh>
        <mesh position={[0.5, -0.12, -0.16]} rotation={[0.1, 0.72, 0.5]}>
          <octahedronGeometry args={[0.09, 0]} />
          <meshStandardMaterial color="#fff1d7" metalness={0.38} roughness={0.26} transparent opacity={0.76} />
        </mesh>

        {petals.map((petal, index) => (
          <mesh
            key={index}
            position={[petal.x, petal.y, petal.z]}
            rotation={[0.24 + index * 0.11, 0.34, petal.r]}
            scale={[0.06, 0.18, 1]}
          >
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial color={index % 2 === 0 ? "#fff4e6" : "#f3eadc"} transparent opacity={0.62} depthWrite={false} />
          </mesh>
        ))}
      </group>
    </Float>
  );
}

export function CornerAccents({ reducedMotion = false }: { reducedMotion?: boolean }) {
  return (
    <>
      <AccentCluster position={[-3.05, 1.42, -1.6]} reducedMotion={reducedMotion} />
      <AccentCluster position={[3.34, -1.46, -1.72]} mirror reducedMotion={reducedMotion} />
      <Sparkles
        count={22}
        scale={[1.6, 1.1, 0.8]}
        size={2.2}
        speed={reducedMotion ? 0 : 0.22}
        opacity={0.56}
        color="#b9955b"
        position={[-3.05, 1.38, -1.8]}
      />
      <Sparkles
        count={24}
        scale={[1.9, 1.2, 0.8]}
        size={2}
        speed={reducedMotion ? 0 : 0.2}
        opacity={0.5}
        color="#d7b98c"
        position={[3.12, -1.32, -1.8]}
      />
    </>
  );
}
