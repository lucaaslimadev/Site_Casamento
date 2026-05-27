import {
  CalendarDays,
  Clock3,
  Gift,
  Heart,
  MapPin,
  MessageCircle,
  Palmtree,
  Sparkles,
  Users
} from "lucide-react";

export const weddingDate = new Date("2026-11-07T16:30:00-03:00");

export const couple = {
  names: "Anna Julia & Lucas Lima",
  dateLabel: "07 de Novembro de 2026",
  welcome:
    "Seja bem-vindo ao nosso espaço de celebração. Preparamos cada detalhe para compartilhar com você a alegria deste capítulo tão especial."
};

export const navItems = [
  { label: "Início", href: "#inicio" },
  { label: "Nossa História", href: "#historia" },
  { label: "O Grande Dia", href: "#grande-dia" },
  { label: "Galeria", href: "#galeria" },
  { label: "Lua de Mel", href: "#lua-de-mel" },
  { label: "Confirmar", href: "#confirmar" }
];

export const images = {
  hero: "/certificado.JPG",
  heroAccent: "/igreja-3-HERO.JPG",
  story: [
    "/casal-6.JPG",
    "/igreja-3-HERO.JPG",
    "/casal-2.JPG",
    "/casal-10.JPG"
  ],
  emotion: "/casal-11.JPG",
  gallery: [
    "/igreja-1.JPG",
    "/casal-1.JPG",
    "/casal-6.JPG",
    "/casal-7.JPG",
    "/igreja-2.JPG",
    "/casal-3.JPG",
    "/casal-8.JPG",
    "/casal-12.JPG",
    "/casal-13.JPG"
  ],
  closing: "/igreja-3-HERO.JPG"
};

export const dayDetails = [
  {
    icon: CalendarDays,
    label: "Data",
    value: "07 de novembro de 2026"
  },
  {
    icon: Clock3,
    label: "Horário",
    value: "Horário a confirmar"
  },
  {
    icon: MapPin,
    label: "Local",
    value: "Local da cerimônia a confirmar"
  }
];

export const honeymoonQuotas = [
  {
    value: "R$ 100",
    title: "Um brinde à nossa viagem",
    icon: Heart
  },
  {
    value: "R$ 200",
    title: "Um jantar especial",
    icon: Sparkles
  },
  {
    value: "R$ 350",
    title: "Um passeio inesquecível",
    icon: Palmtree
  },
  {
    value: "R$ 500",
    title: "Um pedacinho do nosso sonho",
    icon: Gift
  },
  {
    value: "Valor livre",
    title: "Contribua com carinho",
    icon: MessageCircle
  }
];

export const rsvpFields = [
  {
    id: "name",
    label: "Nome completo",
    type: "text",
    placeholder: "Seu nome"
  },
  {
    id: "phone",
    label: "Telefone / WhatsApp",
    type: "tel",
    placeholder: "(00) 00000-0000"
  },
  {
    id: "guests",
    label: "Número de acompanhantes",
    type: "number",
    placeholder: "0",
    icon: Users
  }
];
