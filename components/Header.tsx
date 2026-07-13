"use client";

import { motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { couple, navItems } from "@/src/data/wedding";

export function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const isOverHero = !isScrolled && !isOpen;

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 28);

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <motion.header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,box-shadow] duration-300 ${
        isOverHero
          ? "border-transparent bg-transparent"
          : "border-[#d7b98c]/25 bg-[#fbf7f0]/88 shadow-[0_12px_36px_rgba(61,47,37,0.06)] backdrop-blur-2xl"
      }`}
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.65 }}
    >
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
        <a
          className={`font-serif text-2xl tracking-[0.12em] transition-colors duration-300 ${
            isOverHero ? "text-[#fff9ef]" : "text-[#3d2f25]"
          }`}
          href="#inicio"
          aria-label="Voltar ao início"
        >
          {couple.monogram}
        </a>

        <div className={`hidden items-center gap-7 text-[0.68rem] font-semibold uppercase tracking-[0.2em] transition-colors duration-300 lg:flex ${
          isOverHero ? "text-[#fff9ef]/88" : "text-[#3d2f25]/78"
        }`}>
          {navItems.map((item) => (
            <a className="nav-link" href={item.href} key={item.href}>
              {item.label}
            </a>
          ))}
        </div>

        <button
          className={`inline-flex h-10 w-10 items-center justify-center border transition duration-300 lg:hidden ${
            isOverHero
              ? "border-[#fff9ef]/38 bg-[#1f1a17]/18 text-[#fff9ef] backdrop-blur-sm hover:bg-[#1f1a17]/30"
              : "border-[#d7b98c]/45 bg-[#fffaf3]/70 text-[#3d2f25] hover:bg-[#f3eadc]"
          }`}
          type="button"
          aria-label={isOpen ? "Fechar menu" : "Abrir menu"}
          aria-expanded={isOpen}
          aria-controls="mobile-navigation"
          onClick={() => setIsOpen((current) => !current)}
        >
          {isOpen ? (
            <X className="h-5 w-5" strokeWidth={1.4} />
          ) : (
            <Menu className="h-5 w-5" strokeWidth={1.4} />
          )}
        </button>
      </nav>

      {isOpen ? (
        <motion.div
          id="mobile-navigation"
          className="border-t border-[#d7b98c]/25 bg-[#fbf7f0]/96 px-5 py-5 shadow-[0_22px_60px_rgba(61,47,37,0.08)] backdrop-blur-2xl lg:hidden"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
        >
          <div className="mx-auto grid max-w-7xl gap-1">
            {navItems.map((item) => (
              <a
                className="border-b border-[#d7b98c]/18 py-4 text-sm font-semibold uppercase tracking-[0.18em] text-[#3d2f25]/80"
                href={item.href}
                key={item.href}
                onClick={() => setIsOpen(false)}
              >
                {item.label}
              </a>
            ))}
          </div>
        </motion.div>
      ) : null}
    </motion.header>
  );
}
