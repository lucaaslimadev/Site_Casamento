"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { images } from "@/lib/wedding-content";
import { AnimatedSection } from "./AnimatedSection";
import { SectionHeading } from "./SectionHeading";

const rotations = ["-rotate-4", "rotate-3", "rotate-[-2deg]", "rotate-2"];

export function StorySection() {
  return (
    <AnimatedSection id="historia" className="section-padding bg-[#fffaf3]">
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-[0.86fr_1.14fr]">
        <div>
          <SectionHeading eyebrow="Nossa História" title="Um amor feito de escolhas" align="left">
            Entre encontros, planos e escolhas diárias, construímos um amor que agora desejamos
            celebrar ao lado de quem faz parte da nossa história.
          </SectionHeading>
          <p className="mt-7 max-w-xl text-lg leading-9 text-stone-700">
            Este site nasce como uma pequena extensão desse caminho: um lugar para reunir detalhes,
            memórias, presença e carinho até o dia em que diremos sim cercados pelas pessoas que
            tornam a nossa vida mais bonita.
          </p>
        </div>

        <div className="relative min-h-[540px] sm:min-h-[620px]">
          <div className="absolute left-3 top-8 h-44 w-44 rounded-full border border-[#cfb68e]/60" />
          <div className="absolute bottom-2 right-10 h-28 w-28 rounded-full bg-[#efe0cb]/70" />
          {images.story.map((src, index) => (
            <motion.div
              className={`story-card story-card-${index + 1} ${rotations[index]}`}
              key={src}
              whileHover={{ y: -8, rotate: 0, scale: 1.02 }}
              transition={{ duration: 0.35 }}
            >
              <div className="relative h-full w-full overflow-hidden">
                <Image
                  src={src}
                  alt={`Memória do casal ${index + 1}`}
                  fill
                  sizes="(max-width: 768px) 70vw, 360px"
                  className="object-cover"
                />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </AnimatedSection>
  );
}
