import type { Metadata, Viewport } from "next";

import { ConviteLivro } from "./ConviteLivro";

export const metadata: Metadata = {
  title: "Casamento Anna e Lucas",
  description: "Convite de casamento de Anna e Lucas - 07 de novembro de 2026.",
  openGraph: {
    title: "Casamento Anna e Lucas",
    description: "Convite de casamento de Anna e Lucas - 07 de novembro de 2026.",
    images: [
      {
        url: "/convite-anna-lucas/pages/01-capa-convite-anna-e-lucas.webp",
        width: 1882,
        height: 3344,
      },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: "#f5efe5",
};

export default function AnnaELucasPage() {
  return <ConviteLivro />;
}
