"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowDown, CalendarDays, Heart } from "lucide-react";
import { couple, images } from "@/lib/wedding-content";

export function Hero() {
  return (
    <section id="inicio" className="relative isolate min-h-screen overflow-hidden pt-16">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_18%_20%,rgba(188,151,94,0.16),transparent_30%),linear-gradient(115deg,#fbf7ef_0%,#f4eadc_42%,#fffaf4_100%)]" />
      <div className="absolute left-0 top-24 hidden h-80 w-28 rounded-r-full border border-l-0 border-[#d4bd98]/50 lg:block" />
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-7xl items-center gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[0.92fr_1.08fr] lg:py-20">
        <motion.div
          className="relative z-10 w-full min-w-0 max-w-2xl text-center lg:text-left"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.15 }}
        >
          <p className="eyebrow">Nosso casamento</p>
          <h1 className="mt-5 font-serif text-[clamp(4rem,9vw,7.6rem)] leading-[0.88] text-stone-900">
            Anna Julia
            <span className="block text-[0.52em] italic leading-[1.05] text-[#a57c43]">&</span>
            Lucas Lima
          </h1>
          <p className="mt-8 font-serif text-2xl text-[#8d6838] sm:text-3xl">
            {couple.dateLabel}
          </p>
          <div className="mx-auto my-6 flex items-center justify-center gap-4 text-[#b1874f] lg:mx-0 lg:justify-start">
            <span className="h-px w-14 bg-current" />
            <Heart className="h-4 w-4 fill-current" strokeWidth={1.4} />
            <span className="h-px w-14 bg-current" />
          </div>
          <p className="mx-auto max-w-xl text-base leading-8 text-stone-700 sm:text-lg lg:mx-0">
            {couple.welcome}
          </p>
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
            <a className="button-primary" href="#confirmar">
              Confirmar presença
            </a>
            <a className="button-secondary" href="#grande-dia">
              Ver detalhes
              <ArrowDown className="h-4 w-4" strokeWidth={1.5} />
            </a>
          </div>
        </motion.div>

        <motion.div
          className="relative mx-auto w-full min-w-0 max-w-[620px]"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.95, delay: 0.25 }}
        >
          <div className="photo-frame hero-photo aspect-[4/5] overflow-hidden rounded-t-full">
            <Image
              src={images.hero}
              alt="Anna Julia e Lucas Lima segurando o certificado de casamento"
              fill
              sizes="(max-width: 1024px) 92vw, 48vw"
              priority
              className="object-cover object-[52%_48%]"
            />
          </div>
          <div className="absolute -bottom-6 -left-3 hidden w-48 rotate-[-5deg] border border-[#dac39e] bg-[#fffaf3] p-3 shadow-soft sm:block lg:-left-12 lg:w-56">
            <div className="relative aspect-[4/5] overflow-hidden">
              <Image
                src={images.heroAccent}
                alt="Anna Julia e Lucas em frente à igreja"
                fill
                sizes="224px"
                className="object-cover object-[50%_72%]"
              />
            </div>
          </div>
          <div className="absolute -right-2 top-10 hidden rounded-full border border-[#d6be97] bg-[#fbf7ef] px-5 py-4 shadow-soft sm:flex sm:items-center sm:gap-3 lg:-right-8">
            <CalendarDays className="h-5 w-5 text-[#a67b42]" strokeWidth={1.5} />
            <span className="text-sm uppercase tracking-[0.18em] text-stone-700">07.11.26</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
