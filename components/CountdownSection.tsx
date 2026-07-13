"use client";

import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { weddingDate } from "@/src/data/wedding";
import { AnimatedSection } from "./AnimatedSection";

type TimeLeft = {
  Dias: number;
  Horas: number;
  Minutos: number;
  Segundos: number;
};

function getTimeLeft(): TimeLeft {
  const difference = Math.max(weddingDate.getTime() - Date.now(), 0);

  return {
    Dias: Math.floor(difference / (1000 * 60 * 60 * 24)),
    Horas: Math.floor((difference / (1000 * 60 * 60)) % 24),
    Minutos: Math.floor((difference / (1000 * 60)) % 60),
    Segundos: Math.floor((difference / 1000) % 60)
  };
}

export function CountdownSection() {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);
  const items = useMemo(
    () => Object.entries(timeLeft ?? { Dias: 0, Horas: 0, Minutos: 0, Segundos: 0 }),
    [timeLeft]
  );

  useEffect(() => {
    setTimeLeft(getTimeLeft());
    const timer = window.setInterval(() => setTimeLeft(getTimeLeft()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <AnimatedSection className="countdown-section relative overflow-hidden bg-[#fbf7f0] py-16 sm:py-24">
      <div className="paper-noise absolute inset-0" />
      <div className="relative mx-auto max-w-6xl px-5 text-center sm:px-8">
        <p className="eyebrow">Contagem regressiva premium</p>
        <h2 className="mx-auto mt-4 max-w-3xl font-serif text-[clamp(2.8rem,6vw,5.6rem)] font-medium leading-[0.96] text-[#1f1a17]">
          Faltam poucos dias para o nosso sim
        </h2>
        <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#3d2f25]/72 sm:text-lg">
          Cada dia nos aproxima do momento em que celebraremos esse novo capítulo ao lado de
          pessoas especiais.
        </p>

        <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {items.map(([label, value]) => (
            <div className="countdown-card" key={label}>
              <motion.strong
                key={`${label}-${value}`}
                initial={{ opacity: 0.72, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
              >
                {timeLeft ? String(value).padStart(2, "0") : "--"}
              </motion.strong>
              <span>{label}</span>
            </div>
          ))}
        </div>
      </div>
    </AnimatedSection>
  );
}
