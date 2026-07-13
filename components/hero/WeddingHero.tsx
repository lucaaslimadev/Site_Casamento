"use client";

import { getImageProps } from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";

const transitionEase = [0.22, 1, 0.36, 1] as const;

export function WeddingHero() {
  const shouldReduceMotion = useReducedMotion();
  const { props: desktopHeroImage } = getImageProps({
    src: "/HERO EXTENDIDO.PNG",
    alt: "",
    fill: true,
    priority: true,
    sizes: "100vw",
    quality: 92
  });
  const { props: mobileHeroImage } = getImageProps({
    src: "/HERO.PNG",
    alt: "",
    fill: true,
    priority: true,
    sizes: "100vw",
    quality: 92
  });

  const reveal = (delay: number) => ({
    initial: shouldReduceMotion ? false : { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: shouldReduceMotion ? 0 : 0.72, delay: shouldReduceMotion ? 0 : delay, ease: transitionEase }
  });

  return (
    <section id="inicio" aria-labelledby="hero-title" className="cinematic-hero">
      <div className="cinematic-hero-media" aria-hidden="true">
        <picture>
          <source
            media="(min-width: 768px)"
            srcSet={desktopHeroImage.srcSet}
            sizes={desktopHeroImage.sizes}
          />
          <img {...mobileHeroImage} alt="" className="cinematic-hero-image" />
        </picture>
      </div>

      <div className="cinematic-hero-overlay" aria-hidden="true" />
      <div className="cinematic-hero-vignette" aria-hidden="true" />
      <div className="cinematic-hero-reading-gradient" aria-hidden="true" />

      <div className="cinematic-hero-content-shell">
        <div className="cinematic-hero-content">
          <motion.p className="cinematic-hero-monogram" {...reveal(0.18)}>
            A | L
          </motion.p>

          <motion.p className="cinematic-hero-eyebrow" {...reveal(0.32)}>
            O NOSSO PARA SEMPRE COMEÇA AQUI
          </motion.p>

          <motion.h1 id="hero-title" className="cinematic-hero-title" {...reveal(0.46)}>
            <span className="cinematic-name-line">Anna Júlia</span>{" "}
            <span className="cinematic-name-ampersand">&</span>{" "}
            <span className="cinematic-name-line">Lucas Lima</span>
          </motion.h1>

          <motion.div className="cinematic-hero-divider" aria-hidden="true" {...reveal(0.58)}>
            <span />
          </motion.div>

          <motion.p className="cinematic-hero-date" {...reveal(0.68)}>
            07 de novembro de 2026
          </motion.p>
          <motion.p className="cinematic-hero-place" {...reveal(0.78)}>
            Espaço Andriolli 1 · 18h00
          </motion.p>

          <motion.a className="cinematic-hero-cta" href="#historia" {...reveal(0.88)}>
            Conheça nossa história
          </motion.a>
        </div>
      </div>

      <motion.a
        className="cinematic-scroll-indicator"
        href="#historia"
        aria-label="Descubra nossa história"
        initial={shouldReduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.8, delay: shouldReduceMotion ? 0 : 1.08 }}
      >
        <span>Descubra nossa história</span>
        <ChevronDown aria-hidden="true" />
      </motion.a>
    </section>
  );
}
