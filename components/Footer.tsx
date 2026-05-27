import { Heart } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-[#d7c1a1] bg-[#f4eadc] px-5 py-16 text-center sm:px-8">
      <div className="mx-auto max-w-3xl">
        <div className="mx-auto flex items-center justify-center gap-4 text-[#b1874f]">
          <span className="h-px w-16 bg-current" />
          <Heart className="h-4 w-4 fill-current" strokeWidth={1.4} />
          <span className="h-px w-16 bg-current" />
        </div>
        <p className="mt-8 font-serif text-3xl leading-tight text-stone-900 sm:text-4xl">
          Esperamos você para celebrar conosco este capítulo tão especial.
        </p>
        <p className="mt-8 font-serif text-4xl italic text-[#9c743f]">Anna Julia & Lucas</p>
      </div>
    </footer>
  );
}
