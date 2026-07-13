import OpenAI from "openai";
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { gifts, type Gift } from "../src/data/gifts";

type CliOptions = {
  overwrite: boolean;
  id?: string;
  fallbackOnly: boolean;
};

type ImageGenerationResponse = {
  data?: Array<{
    b64_json?: string;
  }>;
};

const projectRoot = process.cwd();
const outputDir = path.join(projectRoot, "public", "gifts");
const imageModel = process.env.OPENAI_IMAGE_MODEL ?? "gpt-image-1-mini";

function parseArgs(): CliOptions {
  const args = process.argv.slice(2);
  const options: CliOptions = {
    overwrite: args.includes("--overwrite"),
    fallbackOnly: args.includes("--fallback-only")
  };

  const idWithEquals = args.find((arg) => arg.startsWith("--id="));
  if (idWithEquals) {
    options.id = idWithEquals.split("=").slice(1).join("=");
  } else {
    const idIndex = args.indexOf("--id");
    if (idIndex >= 0) {
      options.id = args[idIndex + 1];
    }
  }

  return options;
}

async function fileExists(filePath: string) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function eyes(x: number, y: number, gap = 54) {
  return `
    <circle cx="${x - gap / 2}" cy="${y}" r="12" fill="#3d2f25"/>
    <circle cx="${x + gap / 2}" cy="${y}" r="12" fill="#3d2f25"/>
    <circle cx="${x - gap / 2 + 4}" cy="${y - 4}" r="3" fill="#fffaf3"/>
    <circle cx="${x + gap / 2 + 4}" cy="${y - 4}" r="3" fill="#fffaf3"/>
  `;
}

function smile(x: number, y: number, width = 48) {
  return `<path d="M${x - width / 2} ${y}q${width / 2} 34 ${width} 0" fill="none" stroke="#3d2f25" stroke-width="7" stroke-linecap="round"/>`;
}

function sparkle(x: number, y: number, size = 22) {
  return `<path d="M${x} ${y - size}l7 ${size - 7} ${size - 7} 7-${size - 7} 7-7 ${size - 7}-7-${size - 7}-${size - 7}-7 ${size - 7}-7Z" fill="#d7b98c" opacity="0.9"/>`;
}

function pedestal() {
  return `
    <ellipse cx="512" cy="714" rx="235" ry="34" fill="#3d2f25" opacity="0.08"/>
    <path d="M314 700h396l-34 74H348z" fill="#fffaf3" stroke="#d7b98c" stroke-width="5"/>
  `;
}

function pills() {
  return `
    <ellipse cx="386" cy="666" rx="34" ry="16" fill="#d7b98c" transform="rotate(-18 386 666)"/>
    <ellipse cx="612" cy="668" rx="36" ry="16" fill="#b9955b" transform="rotate(14 612 668)"/>
    <ellipse cx="688" cy="626" rx="24" ry="12" fill="#ead8bd" transform="rotate(-24 688 626)"/>
  `;
}

function sceneForGift(id: string) {
  const gold = "#b9955b";
  const dark = "#3d2f25";
  const cream = "#fffaf3";
  const champagne = "#d7b98c";
  const sand = "#f3eadc";

  const scenes: Record<string, string> = {
    "primeiro-lugar-fila-buffet": `
      ${pedestal()}
      <path d="M320 624h384" stroke="${gold}" stroke-width="18" stroke-linecap="round"/>
      <circle cx="348" cy="624" r="28" fill="${cream}" stroke="${gold}" stroke-width="8"/>
      <circle cx="676" cy="624" r="28" fill="${cream}" stroke="${gold}" stroke-width="8"/>
      <ellipse cx="512" cy="496" rx="150" ry="66" fill="${cream}" stroke="${champagne}" stroke-width="7"/>
      <ellipse cx="512" cy="496" rx="92" ry="38" fill="#f7dfba"/>
      <path d="M452 482c48 30 88 30 124 0" stroke="${gold}" stroke-width="10" fill="none" stroke-linecap="round"/>
      ${eyes(512, 472, 66)}${smile(512, 514, 56)}
      ${sparkle(292, 364)}${sparkle(734, 398, 18)}
    `,
    "rolo-macarrao-emergencias": `
      ${pedestal()}
      <rect x="296" y="462" width="432" height="92" rx="46" fill="#cf955c" stroke="${dark}" stroke-width="6"/>
      <rect x="230" y="486" width="86" height="42" rx="21" fill="${gold}"/>
      <rect x="708" y="486" width="86" height="42" rx="21" fill="${gold}"/>
      ${eyes(512, 498)}${smile(512, 526, 52)}
      <path d="M334 438l-36-46M690 438l36-46" stroke="${dark}" stroke-width="8" stroke-linecap="round"/>
      ${sparkle(452, 358, 18)}${sparkle(612, 352, 18)}
    `,
    "jogo-panelas-moderno": `
      ${pedestal()}
      <ellipse cx="512" cy="590" rx="190" ry="58" fill="${dark}" opacity="0.14"/>
      <rect x="356" y="438" width="312" height="170" rx="42" fill="#bfc4bd" stroke="${dark}" stroke-width="7"/>
      <ellipse cx="512" cy="438" rx="156" ry="46" fill="${cream}" stroke="${dark}" stroke-width="7"/>
      <path d="M356 498h-78M668 498h78" stroke="${dark}" stroke-width="12" stroke-linecap="round"/>
      <path d="M444 384c40-34 94-34 136 0" fill="none" stroke="${gold}" stroke-width="10" stroke-linecap="round"/>
      ${eyes(512, 506)}${smile(512, 540, 54)}${sparkle(708, 360)}
    `,
    "capacete-contra-rolo": `
      ${pedestal()}
      <path d="M330 546c24-118 104-180 184-180s160 62 184 180Z" fill="#f3c469" stroke="${dark}" stroke-width="8"/>
      <path d="M302 548h420" stroke="${dark}" stroke-width="18" stroke-linecap="round"/>
      ${eyes(512, 486)}${smile(512, 522, 48)}
      <rect x="342" y="280" width="280" height="42" rx="21" fill="#cf955c" stroke="${dark}" stroke-width="6" transform="rotate(-12 482 301)"/>
      <path d="M672 310l44-40M704 354l56-18" stroke="${gold}" stroke-width="8" stroke-linecap="round"/>
    `,
    "band-aid-descida-lenha": `
      ${pedestal()}
      <rect x="316" y="430" width="392" height="142" rx="70" fill="#f0c7aa" stroke="${dark}" stroke-width="7" transform="rotate(-8 512 501)"/>
      <rect x="454" y="452" width="116" height="96" rx="24" fill="#fff1dc" stroke="${gold}" stroke-width="5" transform="rotate(-8 512 500)"/>
      ${eyes(512, 494)}<path d="M492 530q20-20 40 0" fill="none" stroke="${dark}" stroke-width="7" stroke-linecap="round"/>
      <path d="M348 370l-64-42M672 612l70 34" stroke="#cf955c" stroke-width="16" stroke-linecap="round"/>
      ${sparkle(690, 380)}
    `,
    "cobertor-coberta-razao": `
      ${pedestal()}
      <path d="M328 412h368v196c-84 46-208 48-368 0Z" fill="#ead8bd" stroke="${dark}" stroke-width="7"/>
      <path d="M328 478c102 42 232 42 368 0" fill="none" stroke="${gold}" stroke-width="8"/>
      <path d="M448 354l32 44 34-54 38 54 34-44 20 78H424Z" fill="${gold}" stroke="${dark}" stroke-width="5"/>
      ${eyes(512, 520)}${smile(512, 554, 48)}
      ${sparkle(716, 414)}
    `,
    "calmantes-dia-casamento": `
      ${pedestal()}
      <rect x="414" y="360" width="196" height="270" rx="38" fill="${cream}" stroke="${dark}" stroke-width="7"/>
      <rect x="438" y="318" width="148" height="56" rx="16" fill="${gold}" stroke="${dark}" stroke-width="6"/>
      <path d="M442 442h140" stroke="${champagne}" stroke-width="18" stroke-linecap="round"/>
      ${eyes(512, 506)}<path d="M492 544q20-18 40 0" fill="none" stroke="${dark}" stroke-width="7" stroke-linecap="round"/>
      ${pills()}${sparkle(668, 382)}
    `,
    "engordar-porquinho": `
      ${pedestal()}
      <ellipse cx="512" cy="506" rx="176" ry="118" fill="#f1b8b5" stroke="${dark}" stroke-width="7"/>
      <circle cx="642" cy="476" r="62" fill="#f1b8b5" stroke="${dark}" stroke-width="7"/>
      <path d="M376 432l-40-60h84Z" fill="#f1b8b5" stroke="${dark}" stroke-width="6"/>
      <circle cx="664" cy="478" r="24" fill="#ffd8d0" stroke="${dark}" stroke-width="5"/>
      <path d="M350 512h-46" stroke="${dark}" stroke-width="10" stroke-linecap="round"/>
      ${eyes(642, 452, 34)}${smile(642, 494, 34)}
      <circle cx="472" cy="360" r="34" fill="${gold}" stroke="${dark}" stroke-width="5"/>
    `,
    "mes-almoco-em-casa": `
      ${pedestal()}
      <rect x="318" y="392" width="388" height="238" rx="42" fill="${cream}" stroke="${dark}" stroke-width="7"/>
      <path d="M318 484h388M448 392v238M576 392v238" stroke="${champagne}" stroke-width="7"/>
      <circle cx="388" cy="438" r="26" fill="#79a486"/><circle cx="514" cy="438" r="26" fill="#cf955c"/><circle cx="640" cy="438" r="26" fill="#f3c469"/>
      ${eyes(512, 546)}${smile(512, 578, 56)}
      ${sparkle(720, 388)}
    `,
    "pagar-oab-noiva": `
      ${pedestal()}
      <path d="M512 332v268M392 392h240" stroke="${dark}" stroke-width="10" stroke-linecap="round"/>
      <path d="M392 392l-76 150h152Zm240 0-76 150h152Z" fill="${cream}" stroke="${gold}" stroke-width="7"/>
      <path d="M330 546h124M570 546h124" stroke="${dark}" stroke-width="7" stroke-linecap="round"/>
      <path d="M512 600c-36-42-82-56-104-18-20 34 28 80 104 126 76-46 124-92 104-126-22-38-68-24-104 18Z" fill="#f1b8b5" stroke="${dark}" stroke-width="6"/>
      ${sparkle(704, 348)}
    `,
    "bar-do-noivo": `
      ${pedestal()}
      <rect x="342" y="424" width="340" height="190" rx="26" fill="${cream}" stroke="${dark}" stroke-width="7"/>
      <circle cx="390" cy="640" r="26" fill="${gold}" stroke="${dark}" stroke-width="6"/><circle cx="634" cy="640" r="26" fill="${gold}" stroke="${dark}" stroke-width="6"/>
      <path d="M418 424v-74h58v74M548 424v-110h62v110" fill="${sand}" stroke="${dark}" stroke-width="6"/>
      <path d="M450 492h126" stroke="${champagne}" stroke-width="10" stroke-linecap="round"/>
      ${eyes(512, 538)}${smile(512, 570, 54)}
    `,
    "upgrade-romance-punta-cana": `
      ${pedestal()}
      <path d="M350 570h146l-62-120h-146Z" fill="#79a486" stroke="${dark}" stroke-width="6"/>
      <path d="M528 570h146l62-120H590Z" fill="#79a486" stroke="${dark}" stroke-width="6"/>
      <path d="M512 626c-48-54-100-70-126-26-24 42 38 92 126 144 88-52 150-102 126-144-26-44-78-28-126 26Z" fill="#f1b8b5" stroke="${dark}" stroke-width="6"/>
      <path d="M512 430c46-70 82-112 120-144" stroke="${gold}" stroke-width="10" stroke-linecap="round"/>
      <path d="M628 292c-62-18-98-6-126 34 54 2 88 18 126-34Z" fill="#79a486" stroke="${dark}" stroke-width="5"/>
    `,
    "taxa-paciencia-noiva": `
      ${pedestal()}
      <path d="M402 374h220l-24 248H426Z" fill="${cream}" stroke="${dark}" stroke-width="7"/>
      <path d="M446 320h132v62H446z" fill="${gold}" stroke="${dark}" stroke-width="6"/>
      <path d="M460 470c28-34 76-34 104 0" fill="none" stroke="${champagne}" stroke-width="10" stroke-linecap="round"/>
      ${eyes(512, 516)}${smile(512, 552, 54)}
      <path d="M650 398c42 22 54 60 34 98" stroke="${gold}" stroke-width="8" fill="none" stroke-linecap="round"/>
    `,
    "sim-amor-voce-tem-razao": `
      ${pedestal()}
      <path d="M380 622V352" stroke="${dark}" stroke-width="10" stroke-linecap="round"/>
      <path d="M386 354c88-52 176 56 264 6v166c-88 50-176-58-264-6Z" fill="${cream}" stroke="${gold}" stroke-width="7"/>
      ${eyes(510, 446)}${smile(510, 480, 52)}
      <path d="M650 336l42-42M672 384l58-8" stroke="${gold}" stroke-width="8" stroke-linecap="round"/>
    `,
    "ar-condicionado-emocional": `
      ${pedestal()}
      <circle cx="512" cy="492" r="138" fill="${cream}" stroke="${dark}" stroke-width="7"/>
      <path d="M512 492m-26-88c80 20 88 96 26 88 32 58-42 102-26 0-70 34-108-50 26-88Z" fill="#bfc4bd" stroke="${dark}" stroke-width="6"/>
      ${eyes(512, 630)}${smile(512, 660, 42)}
      <path d="M284 436c-70-20-90 34-36 48M740 454c70-20 90 34 36 48" stroke="#79a486" stroke-width="9" fill="none" stroke-linecap="round"/>
    `,
    "lucas-nao-gastar-tech": `
      ${pedestal()}
      <ellipse cx="468" cy="526" rx="150" ry="104" fill="#f1b8b5" stroke="${dark}" stroke-width="7"/>
      <rect x="556" y="434" width="178" height="126" rx="18" fill="#bfc4bd" stroke="${dark}" stroke-width="7"/>
      <path d="M536 590h218" stroke="${dark}" stroke-width="14" stroke-linecap="round"/>
      ${eyes(468, 502)}<path d="M448 542q20-22 40 0" fill="none" stroke="${dark}" stroke-width="7" stroke-linecap="round"/>
      <path d="M346 468l-44-44M586 392l44-44" stroke="${gold}" stroke-width="9" stroke-linecap="round"/>
    `,
    "ifood-pos-casamento": `
      ${pedestal()}
      <path d="M360 394h304l44 238H316Z" fill="${cream}" stroke="${dark}" stroke-width="7"/>
      <path d="M424 394c0-70 176-70 176 0" fill="none" stroke="${dark}" stroke-width="8"/>
      <path d="M442 494h140" stroke="${gold}" stroke-width="12" stroke-linecap="round"/>
      ${eyes(512, 540)}${smile(512, 574, 56)}
      <path d="M642 356l42-42M682 412l58-4" stroke="${gold}" stroke-width="8" stroke-linecap="round"/>
    `,
    "noivo-fingir-decoracao": `
      ${pedestal()}
      <path d="M352 564l238-238 76 76-238 238Z" fill="#cf955c" stroke="${dark}" stroke-width="7"/>
      <path d="M580 316l58-58 124 124-58 58Z" fill="#bfc4bd" stroke="${dark}" stroke-width="7"/>
      <path d="M342 410c70 18 116 10 152-24" stroke="#79a486" stroke-width="9" fill="none" stroke-linecap="round"/>
      ${eyes(512, 504)}<path d="M492 536q20-18 40 0" fill="none" stroke="${dark}" stroke-width="7" stroke-linecap="round"/>
    `,
    "presente-lendario-padrinhos": `
      ${pedestal()}
      <path d="M330 474h364v176H330Z" fill="${gold}" stroke="${dark}" stroke-width="7"/>
      <path d="M370 390h284v84H370Z" fill="${cream}" stroke="${dark}" stroke-width="7"/>
      <path d="M512 390v260M330 526h364" stroke="${dark}" stroke-width="8"/>
      <path d="M512 348c-52-70-136-26-92 42 34 50 92 0 92 0s58 50 92 0c44-68-40-112-92-42Z" fill="#f1b8b5" stroke="${dark}" stroke-width="6"/>
      ${sparkle(720, 390)}${sparkle(304, 364)}
    `,
    "controle-remoto-paz": `
      ${pedestal()}
      <rect x="418" y="320" width="188" height="326" rx="58" fill="${cream}" stroke="${dark}" stroke-width="7"/>
      <circle cx="512" cy="414" r="34" fill="#f1b8b5" stroke="${dark}" stroke-width="6"/>
      <circle cx="468" cy="504" r="24" fill="${gold}"/><circle cx="556" cy="504" r="24" fill="#79a486"/>
      <path d="M468 578h88" stroke="${champagne}" stroke-width="14" stroke-linecap="round"/>
      ${eyes(512, 614, 46)}
    `,
    "taxa-nao-roncar": `
      ${pedestal()}
      <path d="M330 510c38-100 180-126 284-70 70 38 88 132 20 184-90 70-246 46-304-114Z" fill="${cream}" stroke="${dark}" stroke-width="7"/>
      <path d="M392 470c56 34 126 38 196 8" stroke="${champagne}" stroke-width="10" fill="none" stroke-linecap="round"/>
      ${eyes(512, 524)}<path d="M492 564q20-20 40 0" fill="none" stroke="${dark}" stroke-width="7"/>
      <path d="M690 394c28-36 76-18 78 20 2 54-68 64-70 8" fill="none" stroke="${gold}" stroke-width="8" stroke-linecap="round"/>
    `,
    "curso-entender-noiva": `
      ${pedestal()}
      <path d="M360 340h310v300H360Z" fill="${cream}" stroke="${dark}" stroke-width="7"/>
      <path d="M420 340v300" stroke="${champagne}" stroke-width="8"/>
      <circle cx="570" cy="494" r="72" fill="none" stroke="${gold}" stroke-width="10"/>
      <path d="M620 544l66 66" stroke="${gold}" stroke-width="12" stroke-linecap="round"/>
      ${eyes(516, 438)}${smile(516, 468, 44)}
    `,
    "manual-montar-moveis": `
      ${pedestal()}
      <path d="M352 448h320v176H352Z" fill="${cream}" stroke="${dark}" stroke-width="7"/>
      <path d="M392 416h240v32H392Z" fill="${gold}" stroke="${dark}" stroke-width="6"/>
      <circle cx="428" cy="536" r="24" fill="${champagne}"/><circle cx="596" cy="536" r="24" fill="${champagne}"/>
      <path d="M456 580h112" stroke="${dark}" stroke-width="9" stroke-linecap="round"/>
      <path d="M306 376l74 74M718 384l-74 74" stroke="${gold}" stroke-width="10" stroke-linecap="round"/>
    `,
    "kit-dr-civilizada": `
      ${pedestal()}
      <path d="M350 492h160v88c0 44-36 80-80 80s-80-36-80-80Z" fill="${cream}" stroke="${dark}" stroke-width="7"/>
      <path d="M514 520h62c44 0 44 70 0 70h-50" fill="none" stroke="${dark}" stroke-width="7"/>
      <path d="M554 492h160v88c0 44-36 80-80 80s-80-36-80-80Z" fill="${cream}" stroke="${dark}" stroke-width="7"/>
      <path d="M426 404c-34-26-22-60 0-78M620 404c34-26 22-60 0-78" stroke="${gold}" stroke-width="8" fill="none" stroke-linecap="round"/>
      ${eyes(430, 548, 42)}${eyes(634, 548, 42)}
    `,
    "vale-netflix-sem-discutir": `
      ${pedestal()}
      <path d="M364 428h296l-34 196H398Z" fill="#f3c469" stroke="${dark}" stroke-width="7"/>
      <circle cx="448" cy="500" r="20" fill="${cream}"/><circle cx="516" cy="482" r="20" fill="${cream}"/><circle cx="586" cy="510" r="20" fill="${cream}"/>
      <path d="M450 372l28 42 34-58 38 58 30-42 22 70H426Z" fill="${gold}" stroke="${dark}" stroke-width="5"/>
      ${eyes(512, 558)}${smile(512, 590, 54)}
    `,
    "caixa-ferramentas-do-amor": `
      ${pedestal()}
      <rect x="336" y="430" width="352" height="196" rx="32" fill="${gold}" stroke="${dark}" stroke-width="7"/>
      <path d="M424 430v-52h176v52M336 500h352" stroke="${dark}" stroke-width="8"/>
      <path d="M512 548c-34-42-86-22-72 24 10 34 72 70 72 70s62-36 72-70c14-46-38-66-72-24Z" fill="#f1b8b5" stroke="${dark}" stroke-width="5"/>
      <path d="M382 380l54 54M666 384l-64 64" stroke="${cream}" stroke-width="10" stroke-linecap="round"/>
    `,
    "plano-fuga-supermercado": `
      ${pedestal()}
      <path d="M348 456h302l-42 168H390Z" fill="${cream}" stroke="${dark}" stroke-width="7"/>
      <path d="M382 456l-28-70h-54" stroke="${dark}" stroke-width="8" fill="none" stroke-linecap="round"/>
      <circle cx="410" cy="650" r="24" fill="${gold}"/><circle cx="590" cy="650" r="24" fill="${gold}"/>
      <path d="M620 388h70v180h-70Z" fill="#79a486" stroke="${dark}" stroke-width="6"/>
      <path d="M690 420c58 24 54 82 2 104" stroke="${gold}" stroke-width="8" fill="none" stroke-linecap="round"/>
    `,
    "cafe-da-manha-casados": `
      ${pedestal()}
      <path d="M350 518c28-88 122-116 190-42-42 28-108 44-190 42Z" fill="#cf955c" stroke="${dark}" stroke-width="6"/>
      <path d="M484 518c28-88 122-116 190-42-42 28-108 44-190 42Z" fill="#cf955c" stroke="${dark}" stroke-width="6"/>
      <path d="M386 572h248v82H386Z" fill="#ead8bd" stroke="${dark}" stroke-width="6"/>
      <path d="M664 472h72v96h-72Z" fill="${cream}" stroke="${dark}" stroke-width="6"/>
      <path d="M736 500h34c34 0 34 44 0 44h-34" fill="none" stroke="${dark}" stroke-width="6"/>
      ${eyes(510, 604)}${smile(510, 636, 42)}
    `,
    "boia-punta-cana": `
      ${pedestal()}
      <path d="M512 606c-96-62-160-122-126-190 30-62 100-42 126 10 26-52 96-72 126-10 34 68-30 128-126 190Z" fill="#f1b8b5" stroke="${dark}" stroke-width="8"/>
      <path d="M512 550c-48-34-84-66-66-102 16-30 52-18 66 8 14-26 50-38 66-8 18 36-18 68-66 102Z" fill="${cream}" stroke="${dark}" stroke-width="6"/>
      <path d="M430 392h64M530 392h64" stroke="${dark}" stroke-width="12" stroke-linecap="round"/>
      <path d="M494 392l18 12 18-12" stroke="${dark}" stroke-width="8" fill="none"/>
      ${sparkle(708, 424)}
    `,
    "protetor-solar-romance": `
      ${pedestal()}
      <rect x="424" y="350" width="176" height="282" rx="42" fill="${cream}" stroke="${dark}" stroke-width="7"/>
      <path d="M452 306h120v60H452Z" fill="${gold}" stroke="${dark}" stroke-width="6"/>
      <circle cx="512" cy="486" r="54" fill="#f3c469" stroke="${dark}" stroke-width="6"/>
      ${eyes(512, 536)}${smile(512, 566, 42)}
      <path d="M640 438c66 16 84 66 50 110" stroke="${gold}" stroke-width="8" fill="none" stroke-linecap="round"/>
    `,
    "jantar-chique-punta-cana": `
      ${pedestal()}
      <circle cx="420" cy="514" r="88" fill="${cream}" stroke="${dark}" stroke-width="7"/>
      <circle cx="604" cy="514" r="88" fill="${cream}" stroke="${dark}" stroke-width="7"/>
      <path d="M420 514c30-34 62-34 88 0M604 514c30-34 62-34 88 0" stroke="${gold}" stroke-width="8" fill="none"/>
      <path d="M510 640c-44-50-96-22-72 32 16 36 72 68 72 68s56-32 72-68c24-54-28-82-72-32Z" fill="#f1b8b5" stroke="${dark}" stroke-width="5"/>
      ${sparkle(512, 360)}${sparkle(710, 426)}
    `,
    "passeio-sem-mapa": `
      ${pedestal()}
      <path d="M336 412l128-48 128 48 96-48v250l-96 48-128-48-128 48Z" fill="${cream}" stroke="${dark}" stroke-width="7"/>
      <path d="M464 364v250M592 412v250" stroke="${champagne}" stroke-width="7"/>
      <circle cx="522" cy="514" r="62" fill="${gold}" stroke="${dark}" stroke-width="6"/>
      <path d="M522 514l76-26-30 74Z" fill="${cream}" stroke="${dark}" stroke-width="5"/>
      ${eyes(522, 596, 42)}
    `,
    "mala-extra-noiva": `
      ${pedestal()}
      <rect x="360" y="402" width="304" height="236" rx="42" fill="#d8b7a0" stroke="${dark}" stroke-width="7"/>
      <path d="M438 402v-58h148v58M432 402v236M592 402v236" stroke="${dark}" stroke-width="7"/>
      <path d="M404 348c66 28 142 28 216 0" stroke="#f1b8b5" stroke-width="18" stroke-linecap="round"/>
      ${eyes(512, 516)}${smile(512, 552, 54)}
      <path d="M650 386l42-42M694 434l58-2" stroke="${gold}" stroke-width="8" stroke-linecap="round"/>
    `,
    "chinelo-luxo-casados": `
      ${pedestal()}
      <path d="M384 404c72 40 84 132 28 218-70-14-100-86-80-146 10-32 28-56 52-72Z" fill="${cream}" stroke="${dark}" stroke-width="7"/>
      <path d="M640 404c-72 40-84 132-28 218 70-14 100-86 80-146-10-32-28-56-52-72Z" fill="${cream}" stroke="${dark}" stroke-width="7"/>
      <path d="M370 486c30 0 44 28 54 62M654 486c-30 0-44 28-54 62" stroke="${gold}" stroke-width="9" fill="none" stroke-linecap="round"/>
      ${sparkle(512, 360)}${sparkle(744, 478)}
    `,
    "vela-cheiro-casa-arrumada": `
      ${pedestal()}
      <rect x="386" y="436" width="252" height="194" rx="38" fill="${cream}" stroke="${dark}" stroke-width="7"/>
      <path d="M512 420c-38-62 42-74 0-128 82 60 38 116 0 128Z" fill="#f3c469" stroke="${dark}" stroke-width="6"/>
      ${eyes(512, 528)}${smile(512, 562, 50)}
      <circle cx="312" cy="492" r="24" fill="#d8d1c2" opacity="0.8"/><circle cx="710" cy="536" r="30" fill="#d8d1c2" opacity="0.7"/>
      <path d="M304 524c58 24 110 12 152-36" stroke="${champagne}" stroke-width="8" fill="none" stroke-linecap="round"/>
    `,
    "tapete-paz-na-entrada": `
      ${pedestal()}
      <path d="M304 454h416v162H304Z" fill="#c7a276" stroke="${dark}" stroke-width="7"/>
      <path d="M512 502c-34-42-86-22-72 24 10 34 72 70 72 70s62-36 72-70c14-46-38-66-72-24Z" fill="${cream}" stroke="${dark}" stroke-width="5"/>
      <path d="M276 390c-54 28-52 76 0 96M748 394c54 28 52 76 0 96" stroke="#bfc4bd" stroke-width="12" fill="none" stroke-linecap="round"/>
    `,
    "despertador-culto-domingo": `
      ${pedestal()}
      <circle cx="512" cy="510" r="140" fill="${cream}" stroke="${dark}" stroke-width="8"/>
      <circle cx="410" cy="344" r="46" fill="${gold}" stroke="${dark}" stroke-width="7"/><circle cx="614" cy="344" r="46" fill="${gold}" stroke="${dark}" stroke-width="7"/>
      <path d="M512 510v-78M512 510l70 46" stroke="${dark}" stroke-width="9" stroke-linecap="round"/>
      ${eyes(512, 570)}<path d="M492 608q20-20 40 0" fill="none" stroke="${dark}" stroke-width="7"/>
      <path d="M360 654l-42 52M664 654l42 52" stroke="${dark}" stroke-width="8" stroke-linecap="round"/>
    `,
    "kit-sobrevivencia-sogra": `
      ${pedestal()}
      <rect x="350" y="404" width="324" height="220" rx="36" fill="${cream}" stroke="${dark}" stroke-width="7"/>
      <path d="M420 404v-58h184v58M350 478h324" stroke="${dark}" stroke-width="7"/>
      <path d="M454 538h116M512 480v116" stroke="#f1b8b5" stroke-width="16" stroke-linecap="round"/>
      <path d="M636 338c54 40 44 112-16 140" stroke="${gold}" stroke-width="8" fill="none" stroke-linecap="round"/>
      ${eyes(512, 604, 44)}
    `,
    "assinatura-flores-desculpas": `
      ${pedestal()}
      <rect x="330" y="356" width="364" height="266" rx="34" fill="${cream}" stroke="${dark}" stroke-width="7"/>
      <path d="M330 450h364" stroke="${dark}" stroke-width="7"/>
      <path d="M512 584c-48-58-114-26-82 34 18 34 82 72 82 72s64-38 82-72c32-60-34-92-82-34Z" fill="#f1b8b5" stroke="${dark}" stroke-width="5"/>
      <circle cx="420" cy="390" r="32" fill="#f1b8b5" stroke="${dark}" stroke-width="5"/><circle cx="512" cy="390" r="32" fill="#f3c469" stroke="${dark}" stroke-width="5"/><circle cx="604" cy="390" r="32" fill="#79a486" stroke="${dark}" stroke-width="5"/>
      <path d="M704 352l44-44M734 414l62-2" stroke="${gold}" stroke-width="8" stroke-linecap="round"/>
    `,
    "vale-nao-lavar-louca": `
      ${pedestal()}
      <circle cx="494" cy="496" r="122" fill="${cream}" stroke="${dark}" stroke-width="7"/>
      <circle cx="494" cy="496" r="70" fill="none" stroke="${champagne}" stroke-width="8"/>
      <path d="M360 624h254l-36 56H396Z" fill="#79a486" stroke="${dark}" stroke-width="6"/>
      <path d="M626 464h92v46h-92Z" fill="${gold}" stroke="${dark}" stroke-width="6" transform="rotate(-18 672 487)"/>
      ${eyes(494, 500, 46)}${smile(494, 532, 44)}
    `,
    "drone-fiscal-gastos": `
      ${pedestal()}
      <rect x="450" y="438" width="124" height="80" rx="26" fill="${cream}" stroke="${dark}" stroke-width="7"/>
      <circle cx="350" cy="420" r="52" fill="none" stroke="${dark}" stroke-width="8"/><circle cx="674" cy="420" r="52" fill="none" stroke="${dark}" stroke-width="8"/>
      <path d="M402 420h96M574 420h48" stroke="${dark}" stroke-width="8"/>
      ${eyes(512, 474, 42)}
      <rect x="384" y="574" width="126" height="78" rx="18" fill="${gold}" stroke="${dark}" stroke-width="6"/>
      <rect x="544" y="568" width="140" height="92" rx="16" fill="#bfc4bd" stroke="${dark}" stroke-width="6"/>
      <path d="M704 492c58 30 58 84 4 118" stroke="${gold}" stroke-width="8" fill="none" stroke-linecap="round"/>
    `,
    "fundo-azeite-premium": `
      ${pedestal()}
      <path d="M380 636c0-150 64-250 132-250s132 100 132 250Z" fill="none" stroke="${dark}" stroke-width="7"/>
      <rect x="462" y="378" width="100" height="226" rx="30" fill="#79a486" stroke="${dark}" stroke-width="7"/>
      <path d="M480 326h64v60h-64Z" fill="${gold}" stroke="${dark}" stroke-width="6"/>
      <circle cx="512" cy="490" r="38" fill="${cream}" stroke="${dark}" stroke-width="5"/>
      ${eyes(512, 552, 42)}${sparkle(686, 396)}
    `,
    "aula-danca-noivos": `
      ${pedestal()}
      <path d="M360 448c76-32 150 24 146 104-80 24-152 4-190-48Z" fill="${cream}" stroke="${dark}" stroke-width="7"/>
      <path d="M560 448c76-32 150 24 146 104-80 24-152 4-190-48Z" fill="#d8b7a0" stroke="${dark}" stroke-width="7"/>
      <path d="M506 554c-24 72 34 104 78 42" stroke="${gold}" stroke-width="10" fill="none" stroke-linecap="round"/>
      <path d="M360 374c58-28 114-14 146 42M560 374c58-28 114-14 146 42" stroke="${champagne}" stroke-width="8" fill="none" stroke-linecap="round"/>
      ${sparkle(512, 336)}
    `,
    "cota-nao-briguem-lua-mel": `
      ${pedestal()}
      <path d="M340 570h146l-62-120H278Z" fill="#79a486" stroke="${dark}" stroke-width="6"/>
      <path d="M538 570h146l62-120H600Z" fill="#79a486" stroke="${dark}" stroke-width="6"/>
      <path d="M512 602V418" stroke="${dark}" stroke-width="8"/>
      <path d="M520 424c58-28 102 16 160-10v100c-58 26-102-18-160 10Z" fill="${cream}" stroke="${gold}" stroke-width="6"/>
      ${eyes(424, 500, 42)}${eyes(602, 500, 42)}
      <path d="M480 632c-30 38-68 38-102 0M646 632c-30 38-68 38-102 0" stroke="${gold}" stroke-width="8" fill="none" stroke-linecap="round"/>
    `
  };

  return scenes[id] ?? scenes["presente-lendario-padrinhos"];
}

function buildFallbackSvg(gift: Gift) {
  const category = escapeXml(gift.category.toUpperCase());
  const title = escapeXml(gift.title);

  return `
    <svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="glow" cx="50%" cy="24%" r="70%">
          <stop offset="0%" stop-color="#fffaf3"/>
          <stop offset="58%" stop-color="#fbf7f0"/>
          <stop offset="100%" stop-color="#f3eadc"/>
        </radialGradient>
        <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="24" stdDeviation="24" flood-color="#3d2f25" flood-opacity="0.13"/>
        </filter>
      </defs>
      <rect width="1024" height="1024" fill="url(#glow)"/>
      <rect x="172" y="184" width="680" height="656" rx="6" fill="#fffaf3" stroke="#d7b98c" stroke-width="3" filter="url(#shadow)"/>
      <text x="512" y="132" text-anchor="middle" font-size="18" font-family="Arial, sans-serif" font-weight="700" letter-spacing="8" fill="#b9955b">${category}</text>
      <text x="512" y="414" text-anchor="middle" font-size="28" font-family="Arial, sans-serif" font-weight="700" letter-spacing="7" fill="#b9955b">MEME PENDENTE</text>
      <text x="512" y="496" text-anchor="middle" font-size="42" font-family="Georgia, serif" fill="#1f1a17">Imagem será gerada</text>
      <text x="512" y="552" text-anchor="middle" font-size="28" font-family="Georgia, serif" fill="#3d2f25">com OPENAI_API_KEY</text>
      <text x="512" y="648" text-anchor="middle" font-size="24" font-family="Arial, sans-serif" fill="#725f51">${title}</text>
      <path d="M342 722h340" stroke="#d7b98c" stroke-width="3"/>
      <circle cx="512" cy="722" r="8" fill="#b9955b"/>
      <g opacity="0">${sceneForGift(gift.id)}</g>
    </svg>
  `;
}

async function writeFallbackPng(gift: Gift, outputPath: string) {
  const svg = buildFallbackSvg(gift);
  await sharp(Buffer.from(svg)).png().toFile(outputPath);
}

async function generateWithOpenAI(client: OpenAI, gift: Gift, outputPath: string) {
  const prompt = [
    "Create an ORIGINAL photorealistic meme image for a funny wedding gift list card.",
    "Visual reference direction: like a clean ecommerce product cutout or absurd meme photo on a white square background, with the humor coming from the object/photo itself. It should feel like a real funny product image found in a viral wedding list, not like a drawing.",
    "Important style rules: realistic object/photo montage, plain white or off-white background, centered subject, no UI, no caption text, no price, no button, no logos, no watermark, no copied reference, no recognizable real people, no child faces, no celebrity likeness, no copyrighted characters, no vector art, no flat illustration.",
    gift.imagePrompt,
    "The final image must clearly match this wedding gift joke:",
    gift.title,
    gift.description,
    "Make the joke instantly understandable from the image alone."
  ].join("\n");

  const response = (await client.images.generate({
    model: imageModel,
    prompt,
    size: "1024x1024",
    quality: "medium"
  })) as ImageGenerationResponse;

  const base64 = response.data?.[0]?.b64_json;
  if (!base64) {
    throw new Error("OpenAI response did not include b64_json image data.");
  }

  await fs.writeFile(outputPath, Buffer.from(base64, "base64"));
}

async function main() {
  const options = parseArgs();
  const selectedGifts = options.id ? gifts.filter((giftItem) => giftItem.id === options.id) : gifts;

  if (options.id && selectedGifts.length === 0) {
    console.error(`No gift found with id "${options.id}".`);
    process.exitCode = 1;
    return;
  }

  await fs.mkdir(outputDir, { recursive: true });

  const hasApiKey = Boolean(process.env.OPENAI_API_KEY);
  const client = hasApiKey && !options.fallbackOnly ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;

  if (!client) {
    console.log("OPENAI_API_KEY not found or --fallback-only enabled. Generating elegant local PNG placeholders.");
  } else {
    console.log(`Generating images with OpenAI model: ${imageModel}`);
  }

  for (const [index, giftItem] of selectedGifts.entries()) {
    const outputPath = path.join(outputDir, `${giftItem.id}.png`);
    const progress = `${index + 1}/${selectedGifts.length}`;

    if (!options.overwrite && (await fileExists(outputPath))) {
      console.log(`[${progress}] Skipping ${giftItem.id}; image already exists.`);
      continue;
    }

    try {
      if (client) {
        console.log(`[${progress}] Generating ${giftItem.id} with OpenAI...`);
        await generateWithOpenAI(client, giftItem, outputPath);
      } else {
        console.log(`[${progress}] Creating fallback PNG for ${giftItem.id}...`);
        await writeFallbackPng(giftItem, outputPath);
      }

      console.log(`[${progress}] Saved ${path.relative(projectRoot, outputPath)}`);
    } catch (error) {
      console.error(`[${progress}] Failed to generate ${giftItem.id}:`, error);

      try {
        console.log(`[${progress}] Writing fallback PNG for ${giftItem.id} after failure...`);
        await writeFallbackPng(giftItem, outputPath);
      } catch (fallbackError) {
        console.error(`[${progress}] Fallback also failed for ${giftItem.id}:`, fallbackError);
      }
    }
  }
}

main().catch((error) => {
  console.error("Unexpected generator error:", error);
  process.exitCode = 1;
});
