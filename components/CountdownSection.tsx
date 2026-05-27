"use client";

import { useEffect, useMemo, useState } from "react";
import { weddingDate } from "@/lib/wedding-content";
import { AnimatedSection } from "./AnimatedSection";

type TimeLeft = {
  dias: number;
  horas: number;
  minutos: number;
  segundos: number;
};

function getTimeLeft(): TimeLeft {
  const difference = Math.max(weddingDate.getTime() - Date.now(), 0);

  return {
    dias: Math.floor(difference / (1000 * 60 * 60 * 24)),
    horas: Math.floor((difference / (1000 * 60 * 60)) % 24),
    minutos: Math.floor((difference / (1000 * 60)) % 60),
    segundos: Math.floor((difference / 1000) % 60)
  };
}

export function CountdownSection() {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);
  const items = useMemo(
    () => Object.entries(timeLeft ?? { dias: 0, horas: 0, minutos: 0, segundos: 0 }),
    [timeLeft]
  );

  useEffect(() => {
    setTimeLeft(getTimeLeft());
    const timer = window.setInterval(() => setTimeLeft(getTimeLeft()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <AnimatedSection className="bg-[#fbf7ef] py-14 sm:py-20">
      <div className="mx-auto max-w-5xl px-5 text-center sm:px-8">
        <p className="eyebrow">Contagem Regressiva</p>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {items.map(([label, value]) => (
            <div className="countdown-card" key={label}>
              <strong>{timeLeft ? String(value).padStart(2, "0") : "--"}</strong>
              <span>{label}</span>
            </div>
          ))}
        </div>
      </div>
    </AnimatedSection>
  );
}
