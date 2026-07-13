import { Heart } from "lucide-react";
import { couple, navItems } from "@/src/data/wedding";

export function Footer() {
  return (
    <footer className="border-t border-[#d7b98c]/45 bg-[#f3eadc] px-5 py-16 text-center sm:px-8">
      <div className="mx-auto max-w-4xl">
        <p className="font-serif text-3xl tracking-[0.12em] text-[#b9955b]">{couple.monogram}</p>
        <div className="mx-auto mt-7 flex items-center justify-center gap-4 text-[#b9955b]">
          <span className="h-px w-16 bg-current" />
          <Heart className="h-4 w-4 fill-current" strokeWidth={1.4} />
          <span className="h-px w-16 bg-current" />
        </div>
        <p className="mt-8 font-serif text-4xl leading-tight text-[#1f1a17] sm:text-5xl">
          Anna Julia & Lucas Lima
        </p>
        <p className="mt-4 text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-[#9a713e]">
          07 de novembro de 2026
        </p>
        <p className="mx-auto mt-7 max-w-2xl text-base leading-8 text-[#3d2f25]/72">
          Com amor, esperamos você para celebrar esse novo capítulo.
        </p>

        <p className="mt-5 font-serif text-2xl italic text-[#9a713e]">
          Nos vemos no nosso grande dia.
        </p>

        <div className="mt-10 flex flex-wrap justify-center gap-x-6 gap-y-3 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-[#3d2f25]/70">
          {navItems.map((item) => (
            <a className="nav-link" href={item.href} key={item.href}>
              {item.label}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
