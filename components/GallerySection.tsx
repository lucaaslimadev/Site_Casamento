"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { images } from "@/lib/wedding-content";
import { AnimatedSection } from "./AnimatedSection";
import { SectionHeading } from "./SectionHeading";

const galleryClasses = [
  "md:col-span-5 md:row-span-2",
  "md:col-span-3",
  "md:col-span-4 md:row-span-2",
  "md:col-span-3",
  "md:col-span-4",
  "md:col-span-5",
  "md:col-span-4",
  "md:col-span-4",
  "md:col-span-4"
];

const objectPositions = [
  "object-[50%_56%]",
  "object-[48%_45%]",
  "object-[50%_52%]",
  "object-[50%_44%]",
  "object-[50%_64%]",
  "object-[50%_48%]",
  "object-[50%_44%]",
  "object-[50%_46%]",
  "object-[50%_50%]"
];

export function GallerySection() {
  return (
    <AnimatedSection id="galeria" className="section-padding bg-[#fffaf3]">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading eyebrow="Galeria Afetiva" title="Fragmentos de nós">
          Uma seleção de momentos reais, escolhidos para guardar o clima desse caminho até o altar:
          cuidado, presença, alegria e a beleza simples de estarmos juntos.
        </SectionHeading>

        <div className="mt-12 grid auto-rows-[220px] grid-cols-1 gap-4 sm:auto-rows-[280px] md:grid-cols-12">
          {images.gallery.map((src, index) => (
            <motion.figure
              className={`gallery-tile ${galleryClasses[index]}`}
              key={src}
              whileHover={{ y: -6 }}
              transition={{ duration: 0.28 }}
            >
              <Image
                src={src}
                alt={`Foto afetiva de Anna Julia e Lucas ${index + 1}`}
                fill
                sizes="(max-width: 768px) 92vw, 42vw"
                className={`object-cover transition duration-700 hover:scale-[1.035] ${objectPositions[index]}`}
              />
            </motion.figure>
          ))}
        </div>
      </div>
    </AnimatedSection>
  );
}
