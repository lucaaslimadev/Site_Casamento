"use client";

import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import { navItems } from "@/lib/wedding-content";

export function Header() {
  return (
    <motion.header
      className="fixed inset-x-0 top-0 z-50 border-b border-stone-900/10 bg-[#fbf7ef]/82 backdrop-blur-xl"
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.65 }}
    >
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
        <a className="font-serif text-lg tracking-[0.16em] text-stone-800" href="#inicio">
          AJ <span className="text-[#ad8750]">&</span> LL
        </a>
        <div className="hidden items-center gap-8 text-[0.72rem] uppercase tracking-[0.24em] text-stone-700 md:flex">
          {navItems.map((item) => (
            <a className="nav-link" href={item.href} key={item.href}>
              {item.label}
            </a>
          ))}
        </div>
        <a
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#b58a50]/30 text-[#9c743f] transition hover:bg-[#b58a50] hover:text-white md:h-auto md:w-auto md:rounded-none md:border-0 md:text-[0.72rem] md:uppercase md:tracking-[0.24em]"
          href="#confirmar"
          aria-label="Confirmar presença"
        >
          <Heart className="h-4 w-4 md:hidden" strokeWidth={1.6} />
          <span className="hidden md:inline">Confirmar presença</span>
        </a>
      </nav>
    </motion.header>
  );
}
