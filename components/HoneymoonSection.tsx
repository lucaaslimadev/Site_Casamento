"use client";

import { ArrowUpRight, Heart, Palmtree } from "lucide-react";
import { motion } from "framer-motion";
import { honeymoonQuotas } from "@/lib/wedding-content";
import { AnimatedSection } from "./AnimatedSection";
import { SectionHeading } from "./SectionHeading";

export function HoneymoonSection() {
  return (
    <AnimatedSection id="lua-de-mel" className="section-padding bg-[#f4eadc]">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading eyebrow="Nossa Lua de Mel" title="Punta Cana, Caribe">
          Como já construímos nosso lar e temos tudo o que precisamos para a casa, escolhemos
          transformar os presentes em memórias. Nosso maior sonho é viver a lua de mel em Punta
          Cana, no Caribe, e cada contribuição nos aproxima um pouco mais dessa viagem tão especial.
        </SectionHeading>

        <div className="mt-12 grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="honeymoon-card">
            {/* Inserir aqui uma imagem real do destino quando estiver disponível. */}
            <div className="destination-art" aria-label="Área visual para futura imagem de Punta Cana">
              <div className="sun" />
              <div className="water water-one" />
              <div className="water water-two" />
              <Palmtree className="absolute bottom-14 left-12 h-20 w-20 text-[#8a6f41]/70" strokeWidth={1.1} />
            </div>
            <div className="p-7 sm:p-9">
              <p className="eyebrow text-left">Destino dos sonhos</p>
              <h3 className="mt-4 font-serif text-4xl text-stone-900">Punta Cana</h3>
              <p className="mt-2 text-stone-600">Caribe</p>
              <div className="mt-7 grid gap-4 border-t border-[#d6bd96] pt-7 sm:grid-cols-2">
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-[#9a7650]">
                    Meta estimada
                  </p>
                  <p className="mt-2 font-serif text-3xl text-stone-900">R$ 18.000,00</p>
                </div>
                <div className="rounded-full border border-[#c4a070]/40 px-5 py-4 text-sm leading-6 text-stone-700">
                  Cada gesto se transforma em uma lembrança dessa viagem.
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {honeymoonQuotas.map(({ value, title, icon: Icon }, index) => (
              <motion.article
                className={index === honeymoonQuotas.length - 1 ? "quota-card sm:col-span-2" : "quota-card"}
                key={title}
                whileHover={{ y: -5 }}
                transition={{ duration: 0.25 }}
              >
                <div className="flex items-start justify-between gap-5">
                  <Icon className="h-6 w-6 text-[#a67b42]" strokeWidth={1.45} />
                  <Heart className="h-4 w-4 text-[#c6a472]" strokeWidth={1.4} />
                </div>
                <p className="mt-8 font-serif text-3xl text-stone-900">{value}</p>
                <h3 className="mt-2 text-base leading-7 text-stone-700">{title}</h3>
                <button className="quota-button" type="button">
                  Contribuir
                  <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
                </button>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </AnimatedSection>
  );
}
