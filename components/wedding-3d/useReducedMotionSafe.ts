"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

function canUseWebGL() {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl") || canvas.getContext("experimental-webgl"));
  } catch {
    return false;
  }
}

export function useReducedMotionSafe() {
  const reducedMotion = useReducedMotion();
  const [webGLAvailable, setWebGLAvailable] = useState(false);

  useEffect(() => {
    setWebGLAvailable(canUseWebGL());
  }, []);

  return {
    shouldReduceMotion: Boolean(reducedMotion),
    webGLAvailable
  };
}
