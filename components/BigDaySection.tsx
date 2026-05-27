"use client";

import { Heart } from "lucide-react";
import { AnimatedSection } from "./AnimatedSection";
import { SectionHeading } from "./SectionHeading";
import { dayDetails } from "@/lib/wedding-content";

export function BigDaySection() {
  return (
    <AnimatedSection id="grande-dia" className="section-padding bg-[#f7efe3]">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading eyebrow="O Grande Dia" title="07 de novembro de 2026">
          Será uma celebração leve, elegante e cheia de significado. Em breve, todos os detalhes
          finais estarão aqui para que você se organize com tranquilidade.
        </SectionHeading>

        <div className="mx-auto mt-12 grid max-w-4xl gap-4 md:grid-cols-3">
          {dayDetails.map(({ icon: Icon, label, value }) => (
            <div className="detail-card" key={label}>
              <Icon className="h-6 w-6 text-[#a67b42]" strokeWidth={1.45} />
              <p className="mt-5 text-xs uppercase tracking-[0.24em] text-[#9a7650]">{label}</p>
              <p className="mt-3 font-serif text-2xl leading-tight text-stone-900">{value}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 flex justify-center">
          <a className="button-primary" href="#confirmar">
            <Heart className="h-4 w-4" strokeWidth={1.5} />
            Confirmar presença
          </a>
        </div>
      </div>
    </AnimatedSection>
  );
}
