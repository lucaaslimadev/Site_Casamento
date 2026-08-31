export type GiftCategory = "Presentes divertidos" | "Casa nova" | "Lua de mel" | "Experiências";

export type Gift = {
  id: string;
  slug: string;
  title: string;
  description: string;
  price: number;
  category: GiftCategory;
  image: string;
  imagePrompt: string;
  active: boolean;
};

export const giftCategories: Array<"Todos" | GiftCategory> = [
  "Todos",
  "Presentes divertidos",
  "Casa nova",
  "Lua de mel",
  "Experiências"
];

const visualStyle =
  "Original photorealistic meme-card image inspired by funny Brazilian wedding gift list videos. Show one literal absurd object, product cutout, or believable staged photo montage that immediately explains the joke. Pure white or soft off-white square background, centered subject, clean ecommerce/product-photo lighting, realistic shadows, funny but polished. Do not copy any reference image. No TikTok UI, no caption text inside the image, no logos, no watermark, no copyrighted characters, no recognizable real people, no child faces, not a vector illustration, not a flat drawing, not a cute icon.";

function gift(
  id: string,
  title: string,
  description: string,
  price: number,
  category: GiftCategory,
  imagePrompt: string
): Gift {
  return {
    id,
    slug: id,
    title,
    description,
    price,
    category,
    image: `/gifts/${id}.png`,
    imagePrompt: `${imagePrompt} ${visualStyle}`,
    active: true
  };
}

export function findGiftById(giftId: string, catalog: readonly Gift[] = gifts) {
  return catalog.find((item) => item.id === giftId);
}

export const gifts: Gift[] = [
  {
    ...gift(
      "seguranca-pai-noiva",
      "Segurança para o pai da noiva não beber antes do casamento",
      "Um reforço de elegância para manter o discurso emocionante e o copo sempre sob supervisão.",
      1378.1,
      "Presentes divertidos",
      "A miniature brass security barrier protecting a crystal water tumbler with a gold bow tie, premium humorous wedding product photography."
    ),
    image: "/gifts/seguranca-pai-noiva.png"
  },
  {
    ...gift(
      "amo-voces-gastei-toda-grana-look",
      "Amo vocês, mas gastei toda grana no look",
      "Uma contribuição cheia de estilo para quem já entregou tudo na produção do grande dia.",
      510,
      "Presentes divertidos",
      "Red satin heels and a small gold coin purse, premium humorous wedding product photography."
    ),
    image: "/gifts/amo-voces-look.png"
  },
  {
    ...gift(
      "adicional-bar-drinks-ate-amanhecer",
      "Adicional de horas pro bar de drinks ficar até amanhecer",
      "Para que os brindes, as histórias e a pista tenham tempo de sobra para render memórias.",
      4828.52,
      "Experiências",
      "Polished brass cocktail shaker, crystal coupe and elegant clock, premium wedding product photography."
    ),
    image: "/gifts/bar-drinks-ate-amanhecer.png"
  },
  gift(
    "primeiro-lugar-fila-buffet",
    "Primeiro lugar na fila do buffet",
    "Um patrocínio estratégico para chegar no salpicão antes dos comentários da tia.",
    900,
    "Experiências",
    "A humorous elegant studio image of a tiny golden queue barrier leading to a luxurious dinner plate, like a VIP buffet pass, playful and refined."
  ),
  gift(
    "rolo-macarrao-emergencias",
    "Rolo de macarrão para emergências matrimoniais",
    "Para resolver debates domésticos com tradição, drama e uma pitada de farinha.",
    340,
    "Presentes divertidos",
    "A funny elegant studio image of a wooden rolling pin displayed like a priceless ceremonial object on a small pedestal, premium humorous composition."
  ),
  gift(
    "jogo-panelas-moderno",
    "Jogo de panelas moderno",
    "Porque o amor é lindo, mas arroz grudado testa qualquer romance.",
    420,
    "Casa nova",
    "A playful premium studio image of shiny modern pans stacked like luxury jewelry, with one pan wearing a tiny wedding veil made of translucent fabric."
  ),
  gift(
    "capacete-contra-rolo",
    "Capacete contra rolo de macarrão",
    "Equipamento oficial de sobrevivência para opiniões perigosamente sinceras.",
    360,
    "Presentes divertidos",
    "A humorous premium studio image of a glossy safety helmet with a tiny rolling pin reflected on it, centered on a soft beige background."
  ),
  gift(
    "band-aid-descida-lenha",
    "Band-aid para quando a noiva descer a lenha no noivo",
    "Kit simbólico para pequenos acidentes de sinceridade conjugal.",
    400,
    "Presentes divertidos",
    "A funny elegant studio image of a luxury first aid box with heart-shaped bandages and a tiny wooden stick beside it, clean off-white background."
  ),
  gift(
    "cobertor-coberta-razao",
    "Cobertor para a noiva estar sempre coberta de razão",
    "Conforto, elegância e a verdade absoluta em tamanho casal.",
    420,
    "Casa nova",
    "A cozy elegant studio image of a plush blanket folded like a luxury product with a small golden crown resting on top, humorous refined tone."
  ),
  gift(
    "calmantes-dia-casamento",
    "Calmantes para o dia do casamento",
    "Para transformar nervosismo em sorriso bonito nas fotos.",
    380,
    "Presentes divertidos",
    "A charming anxious-looking small bottle of calming pills with wedding ribbons and tiny hearts around it, premium humorous product style."
  ),
  gift(
    "engordar-porquinho",
    "Ajude a engordar nosso porquinho",
    "O porquinho agradece. A planilha do casal também.",
    450,
    "Casa nova",
    "A funny elegant studio image of a smiling ceramic piggy bank looking proudly plump, with a tiny bow tie, centered on an off-white background."
  ),
  gift(
    "mes-almoco-em-casa",
    "Um mês de almoço garantido em casa",
    "Para fingirmos maturidade culinária durante algumas semanas.",
    1000,
    "Casa nova",
    "A humorous premium studio image of many neat meal prep containers arranged like a luxury tasting menu, with one container wearing a tiny crown."
  ),
  gift(
    "bar-do-noivo",
    "Patrocinar o bar do noivo",
    "Porque todo grande amor merece um brinde à altura.",
    350,
    "Presentes divertidos",
    "A premium humorous studio image of a tiny elegant home bar cart with sparkling glasses and a groom bow tie hanging from it, soft champagne background."
  ),
  gift(
    "upgrade-romance-punta-cana",
    "Upgrade do romance na lua de mel",
    "Para transformar uma viagem especial em uma memória cinematográfica.",
    850,
    "Lua de mel",
    "A refined funny studio image of two tiny beach chairs under a miniature palm tree with heart-shaped sunglasses, luxurious Caribbean honeymoon mood."
  ),
  gift(
    "taxa-paciencia-noiva",
    "Taxa oficial de paciência da noiva",
    "Para garantir doses extras de amor, calma e compreensão no novo lar.",
    500,
    "Presentes divertidos",
    "A humorous elegant studio image of a crystal bottle labeled only with a small heart symbol, filled with glowing calm energy, premium wedding mood."
  ),
  gift(
    "sim-amor-voce-tem-razao",
    "Vale 'sim, amor, você tem razão'",
    "Um presente útil, elegante e provavelmente muito necessário.",
    550,
    "Presentes divertidos",
    "A funny refined studio image of a folded white flag made of silk placed on a golden stand, with a tiny heart charm, premium minimal composition."
  ),
  gift(
    "ifood-pos-casamento",
    "Fundo emergencial do iFood pós-casamento",
    "Para os dias em que cozinhar for apenas uma linda teoria.",
    750,
    "Casa nova",
    "A humorous elegant studio image of a fancy takeaway bag presented like a luxury handbag, with a tiny wedding ring beside it."
  ),
  gift(
    "noivo-fingir-decoracao",
    "Pix para o noivo fingir que ajudou na decoração",
    "A contribuição perfeita para manter viva a ilusão de participação ativa.",
    900,
    "Presentes divertidos",
    "A funny refined studio image of a single confused hammer beside elegant wedding flowers and ribbon, like it arrived too late to help."
  ),
  gift(
    "presente-lendario-padrinhos",
    "Presente lendário dos padrinhos",
    "Não é obrigação, mas ficará eternizado nas conversas de família.",
    1600,
    "Presentes divertidos",
    "A premium humorous studio image of a glowing treasure chest with wedding rings and confetti inside, clean elegant off-white background."
  ),
  gift(
    "curso-entender-noiva",
    "Curso intensivo para entender a noiva",
    "Módulo um: perceber o que mudou sem precisar de dica.",
    620,
    "Presentes divertidos",
    "A refined funny studio image of a thick elegant manual with a heart bookmark and a small magnifying glass, no readable text on the cover."
  ),
  gift(
    "manual-montar-moveis",
    "Manual emocional para montar móveis sem brigar",
    "Porque parafuso sobrando é teste de caráter.",
    570,
    "Casa nova",
    "A humorous elegant studio image of tiny furniture screws arranged in a heart shape beside a miniature allen key, premium product composition."
  ),
  gift(
    "kit-dr-civilizada",
    "Kit DR civilizada",
    "Inclui chá, escuta ativa e zero mensagens em caps lock.",
    460,
    "Presentes divertidos",
    "A funny premium studio image of two elegant teacups facing each other with tiny speech bubbles made of steam, clean off-white background."
  ),
  gift(
    "vale-netflix-sem-discutir",
    "Vale escolher o filme sem discutir",
    "Uma noite de paz audiovisual patrocinada por você.",
    300,
    "Experiências",
    "A humorous refined studio image of a golden popcorn bowl wearing a tiny crown and holding a small remote, premium movie night mood, no logos."
  ),
  gift(
    "cafe-da-manha-casados",
    "Café da manhã dos recém-casados",
    "Para começar o dia com amor, pão quente e pouca pressa.",
    490,
    "Experiências",
    "A charming humorous studio image of two croissants tucked under a tiny blanket beside two coffee cups, premium breakfast composition."
  ),
  gift(
    "boia-punta-cana",
    "Boia oficial da lua de mel",
    "Para flutuar com estilo e zero boletos na cabeça.",
    530,
    "Lua de mel",
    "A refined funny studio image of a luxury inflatable pool float shaped like a heart with tiny sunglasses, centered on an off-white studio background."
  ),
  gift(
    "protetor-solar-romance",
    "Protetor solar do romance",
    "Para proteger a pele e deixar o amor bronzeado na medida.",
    380,
    "Lua de mel",
    "A humorous elegant studio image of a sunscreen bottle wearing a tiny veil and sunglasses beside a small seashell, premium Caribbean mood."
  ),
  gift(
    "jantar-chique-punta-cana",
    "Jantar chique da lua de mel",
    "Para um brinde bonito, sem olhar o preço do cardápio.",
    950,
    "Lua de mel",
    "A premium funny studio image of two tiny elegant dinner plates with miniature palm leaves and heart-shaped candlelight, clean beige background."
  ),
  gift(
    "passeio-sem-mapa",
    "Passeio onde o noivo jura que sabe o caminho",
    "Spoiler: talvez não saiba, mas vai render história.",
    720,
    "Lua de mel",
    "A humorous refined studio image of a tiny compass spinning beside a folded tropical map with heart pins, no readable labels, premium travel style."
  ),
  gift(
    "mala-extra-noiva",
    "Mala extra da noiva",
    "Porque três looks por dia é planejamento, não exagero.",
    800,
    "Lua de mel",
    "A funny elegant studio image of a chic suitcase slightly overflowing with neatly folded pastel outfits and a tiny tiara, premium clean composition."
  ),
  gift(
    "chinelo-luxo-casados",
    "Chinelo de luxo dos casados",
    "Para circular pela casa com conforto e autoridade matrimonial.",
    360,
    "Casa nova",
    "A humorous premium studio image of two fluffy slippers displayed like royal shoes on a small pedestal, with tiny wedding rings nearby."
  ),
  gift(
    "kit-sobrevivencia-sogra",
    "Kit sobrevivência aos almoços de família",
    "Com sorriso bonito, prato cheio e respostas diplomáticas.",
    580,
    "Experiências",
    "A humorous premium studio image of a tiny elegant survival kit with a fork, napkin, heart badge, and diplomatic smile mask, clean background."
  ),
  gift(
    "assinatura-flores-desculpas",
    "Assinatura de flores para pedidos de desculpa",
    "Porque prevenir é bom, mas ter flores prontas é sabedoria.",
    660,
    "Presentes divertidos",
    "A refined funny studio image of a bouquet emerging from a tiny emergency glass case, elegant floral humor on an off-white background."
  ),
  gift(
    "vale-nao-lavar-louca",
    "Vale não lavar louça no domingo",
    "Uma pequena folga para manter o romance e a pia sob negociação.",
    510,
    "Casa nova",
    "A humorous elegant studio image of a sparkling plate relaxing in a tiny lounge chair with bubbles around it, premium clean composition."
  ),
  gift(
    "aula-danca-noivos",
    "Aula de dança para não pisar no vestido",
    "Investimento em elegância, coordenação motora e paz nas fotos.",
    640,
    "Experiências",
    "A refined funny studio image of two tiny dance shoes carefully avoiding a small white fabric train, elegant wedding practice composition."
  )
];
