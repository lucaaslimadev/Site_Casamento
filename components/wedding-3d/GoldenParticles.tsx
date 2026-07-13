"use client";

import { Sparkles } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import type { Mesh } from "three";

type Petal = {
  position: [number, number, number];
  rotation: [number, number, number];
  speed: number;
  drift: number;
};

function FloatingPetals({ reducedMotion = false }: { reducedMotion?: boolean }) {
  const petals = useMemo<Petal[]>(
    () =>
      Array.from({ length: 12 }, (_, index) => ({
        position: [
          -3.4 + (index % 6) * 1.28,
          -1.7 + Math.floor(index / 6) * 1.9,
          -1.8 - (index % 4) * 0.32
        ],
        rotation: [0.2 + index * 0.12, 0.28 + index * 0.08, index * 0.28],
        speed: 0.15 + (index % 5) * 0.025,
        drift: 0.12 + (index % 3) * 0.035
      })),
    []
  );

  return (
    <group>
      {petals.map((petal, index) => (
        <Petal key={index} petal={petal} reducedMotion={reducedMotion} />
      ))}
    </group>
  );
}

function Petal({ petal, reducedMotion }: { petal: Petal; reducedMotion: boolean }) {
  const ref = useRef<Mesh>(null);

  useFrame(({ clock }) => {
    if (!ref.current || reducedMotion) {
      return;
    }

    const elapsed = clock.getElapsedTime();
    ref.current.position.y = petal.position[1] + Math.sin(elapsed * petal.speed + petal.rotation[2]) * petal.drift;
    ref.current.position.x = petal.position[0] + Math.cos(elapsed * petal.speed * 0.72 + petal.rotation[0]) * 0.08;
    ref.current.rotation.z = petal.rotation[2] + Math.sin(elapsed * petal.speed) * 0.2;
  });

  return (
    <mesh ref={ref} position={petal.position} rotation={petal.rotation} scale={[0.08, 0.2, 1]}>
      <planeGeometry args={[1, 1, 1, 1]} />
      <meshBasicMaterial color="#fff4e6" transparent opacity={0.52} depthWrite={false} />
    </mesh>
  );
}

export function GoldenParticles({ reducedMotion = false }: { reducedMotion?: boolean }) {
  return (
    <>
      <Sparkles
        count={54}
        scale={[6.8, 3.1, 2.4]}
        size={1.65}
        speed={reducedMotion ? 0 : 0.16}
        opacity={0.42}
        color="#d7b98c"
        position={[0.7, 0.6, -1.8]}
      />
      <FloatingPetals reducedMotion={reducedMotion} />
    </>
  );
}
