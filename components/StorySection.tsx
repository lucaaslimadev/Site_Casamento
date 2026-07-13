"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { couple } from "@/src/data/wedding";
import { images } from "@/src/data/gallery";
import { AnimatedSection } from "./AnimatedSection";
import { SectionHeading } from "./SectionHeading";

const rotations = ["-rotate-3", "rotate-2", "rotate-[-1.5deg]", "rotate-[2.5deg]"];

export function StorySection() {
  return (
    <AnimatedSection id="historia" className="section-padding bg-[#fffaf3]">
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-[0.84fr_1.16fr]">
        <div>
          <SectionHeading eyebrow="Nossa história" title="Um amor feito de escolhas" align="left">
            {couple.storyText}
          </SectionHeading>
          <div className="mt-9 max-w-xl border-l border-[#d7b98c] pl-6">
            <p className="font-serif text-3xl italic leading-tight text-[#9a713e]">
              Cada detalhe até aqui virou memória. Cada memória nos trouxe para mais perto do sim.
            </p>
          </div>
        </div>

        <div className="story-collage relative min-h-[560px] sm:min-h-[660px]">
          <div className="absolute right-0 top-2 h-52 w-52 rounded-full border border-[#d7b98c]/50" />
          <div className="absolute bottom-12 left-4 h-24 w-24 bg-[#f3eadc]/90" />
          {images.story.map((src, index) => (
            <motion.figure
              className={`story-card story-card-${index + 1} ${rotations[index]}`}
              key={src}
              whileHover={{ y: -8, rotate: 0, scale: 1.015 }}
              transition={{ duration: 0.35 }}
            >
              <div className="relative h-full w-full overflow-hidden">
                <Image
                  src={src}
                  alt={`Memória de Anna Julia e Lucas Lima ${index + 1}`}
                  fill
                  sizes="(max-width: 768px) 70vw, 360px"
                  className="object-cover object-[50%_46%]"
                />
              </div>
            </motion.figure>
          ))}
          <div className="absolute bottom-8 right-6 hidden max-w-[14rem] border border-[#d7b98c]/45 bg-[#fbf7f0]/92 px-5 py-4 shadow-soft backdrop-blur sm:block">
            <p className="text-[0.66rem] font-semibold uppercase tracking-[0.22em] text-[#b9955b]">
              Anna Julia & Lucas
            </p>
            <p className="mt-2 text-sm leading-6 text-[#3d2f25]/72">Uma história íntima, real e cheia de escolhas bonitas.</p>
          </div>
        </div>
      </div>
    </AnimatedSection>
  );
}
