"use client";

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import type { MouseEvent, ReactNode } from "react";

type PremiumTiltCardProps = {
  children: ReactNode;
  className?: string;
  hoverLift?: boolean;
};

export function PremiumTiltCard({ children, className = "", hoverLift = true }: PremiumTiltCardProps) {
  const shouldReduceMotion = useReducedMotion();
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 170, damping: 24, mass: 0.35 });
  const smoothY = useSpring(pointerY, { stiffness: 170, damping: 24, mass: 0.35 });
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-4, 4]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [4, -4]);

  function handleMouseMove(event: MouseEvent<HTMLElement>) {
    if (shouldReduceMotion || window.matchMedia("(pointer: coarse)").matches) {
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    pointerX.set((event.clientX - rect.left) / rect.width - 0.5);
    pointerY.set((event.clientY - rect.top) / rect.height - 0.5);
  }

  function handleMouseLeave() {
    pointerX.set(0);
    pointerY.set(0);
  }

  return (
    <motion.div
      className={`premium-tilt ${className}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={shouldReduceMotion ? undefined : { rotateX, rotateY }}
      whileHover={hoverLift && !shouldReduceMotion ? { y: -6 } : undefined}
      transition={{ duration: 0.28 }}
    >
      {children}
    </motion.div>
  );
}
