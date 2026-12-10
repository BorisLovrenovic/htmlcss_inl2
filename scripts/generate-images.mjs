/**
 * Genererar illustrerade talarporträtt och en statisk karta som SVG
 * och konverterar dem till AVIF + WebP i två storlekar med sharp.
 *
 * Kör: npm run images
 */
import { mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const OUT_DIR = new URL("../img/", import.meta.url);

/** Talare: färger och frisyr styr illustrationen. */
const speakers = [
  {
    slug: "amira-haddad",
    bg: "#e7c9a9",
    shirt: "#7a3e2b",
    skin: "#b57a56",
    hair: "#2b1b14",
    style: "long",
  },
  {
    slug: "johan-lindqvist",
    bg: "#c9d8c5",
    shirt: "#2f4a3a",
    skin: "#f0c9a8",
    hair: "#c9a15a",
    style: "short",
  },
  {
    slug: "saga-nilsson",
    bg: "#f1d7c6",
    shirt: "#a3472c",
    skin: "#f3d0b6",
    hair: "#8a3b1f",
    style: "bun",
  },
  {
    slug: "mateo-rivera",
    bg: "#d6d1e6",
    shirt: "#3a3550",
    skin: "#c68c64",
    hair: "#1d1613",
    style: "curly",
  },
  {
    slug: "linnea-berg",
    bg: "#cfe0e3",
    shirt: "#26545c",
    skin: "#f5d5bd",
    hair: "#e3c27a",
    style: "ponytail",
  },
  {
    slug: "elias-okafor",
    bg: "#ead9b8",
    shirt: "#5b3a1e",
    skin: "#7a4b32",
    hair: "#141010",
    style: "beard",
  },
];

function hairBack(style, color) {
  switch (style) {
    case "long":
      return `<path d="M128 170c0-60 32-100 72-100s72 40 72 100v120h-144z" fill="${color}"/>`;
    case "ponytail":
      return `<path d="M262 150c40 20 46 90 20 140-10-40-24-70-40-90z" fill="${color}"/>`;
    default:
      return "";
  }
}

function hairFront(style, color) {
  switch (style) {
    case "short":
      return `<path d="M138 160c0-44 28-76 62-76s62 32 62 76c-18-22-38-30-62-30s-44 8-62 30z" fill="${color}"/>`;
    case "bun":
      return `<circle cx="200" cy="72" r="30" fill="${color}"/>
        <path d="M138 165c0-46 28-80 62-80s62 34 62 80c-14-30-36-44-62-44s-48 14-62 44z" fill="${color}"/>`;
    case "curly":
      return [
        [150, 120],
        [175, 98],
        [205, 92],
        [233, 104],
        [252, 130],
        [142, 150],
        [258, 158],
      ]
        .map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="26" fill="${color}"/>`)
        .join("");
    case "long":
    case "ponytail":
      return `<path d="M136 170c0-50 28-86 64-86s64 36 64 86c-22-34-44-46-64-46s-44 12-64 46z" fill="${color}"/>`;
    case "beard":
      return `<path d="M144 150c4-40 28-64 56-64s52 24 56 64c-16-14-36-20-56-20s-40 6-56 20z" fill="${color}"/>
        <path d="M146 186c4 52 28 78 54 78s50-26 54-78c-10 20-28 30-54 30s-44-10-54-30z" fill="${color}"/>`;
    default:
      return "";
  }
}

function speakerSvg({ bg, shirt, skin, hair, style }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
  <rect width="400" height="400" fill="${bg}"/>
  <circle cx="330" cy="70" r="90" fill="#ffffff" opacity="0.25"/>
  <circle cx="60" cy="360" r="70" fill="#000000" opacity="0.06"/>
  ${hairBack(style, hair)}
  <path d="M70 400c0-80 58-130 130-130s130 50 130 130z" fill="${shirt}"/>
  <rect x="178" y="220" width="44" height="60" rx="18" fill="${skin}"/>
  <ellipse cx="200" cy="175" rx="60" ry="72" fill="${skin}"/>
  ${hairFront(style, hair)}
  <circle cx="178" cy="178" r="5" fill="#2a1d17"/>
  <circle cx="222" cy="178" r="5" fill="#2a1d17"/>
  <path d="M182 212c10 9 26 9 36 0" stroke="#2a1d17" stroke-width="4" fill="none" stroke-linecap="round"/>
</svg>`;
}

function mapSvg() {
  const street = (d, w = 18) =>
    `<path d="${d}" stroke="#ffffff" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
  const label = (x, y, text, rotate = 0, size = 20) =>
    `<text x="${x}" y="${y}" transform="rotate(${rotate} ${x} ${y})" font-family="Arial, Helvetica, sans-serif" font-size="${size}" fill="#4a3b33" text-anchor="middle">${text}</text>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" width="1200" height="800">
  <rect width="1200" height="800" fill="#efe6d8"/>
  <path d="M0 640c180-40 360 30 560 0s420-70 640-20v200H0z" fill="#9cc3cf"/>
  ${label(260, 735, "Riddarfjärden", 0, 26)}
  <rect x="800" y="214" width="300" height="172" rx="18" fill="#bcd3a8"/>
  ${label(950, 308, "Kungsträdgården", 0, 22)}
  ${street("M0 180H1200", 26)}
  ${street("M0 420H1200", 26)}
  ${street("M180 0V620", 22)}
  ${street("M520 0V600", 22)}
  ${street("M760 0V610", 18)}
  ${street("M0 300H760", 14)}
  ${label(640, 400, "Kungsgatan")}
  ${label(1000, 160, "Mäster Samuelsgatan")}
  ${label(168, 520, "Vasagatan", -90)}
  ${label(508, 540, "Drottninggatan", -90)}
  ${label(360, 290, "Bryggargatan")}
  <rect x="42" y="460" width="96" height="60" rx="10" fill="#1f5f6b"/>
  ${label(90, 500, "T", 0, 32).replace('fill="#4a3b33"', 'fill="#ffffff" font-weight="bold"')}
  ${label(90, 550, "T-Centralen", 0, 18)}
  <circle cx="600" cy="230" r="16" fill="#1f5f6b"/>
  ${label(600, 237, "B", 0, 18).replace('fill="#4a3b33"', 'fill="#ffffff" font-weight="bold"')}
  ${label(660, 237, "Buss 53", 0, 18)}
  <g transform="translate(360 260)">
    <path d="M0 0c-26-34-40-56-40-78a40 40 0 0 1 80 0c0 22-14 44-40 78z" fill="#a3472c" stroke="#ffffff" stroke-width="4"/>
    <circle cx="0" cy="-78" r="14" fill="#ffffff"/>
  </g>
  <rect x="250" y="96" width="220" height="62" rx="12" fill="#2b1b14"/>
  ${label(360, 136, "Kafferosteriet", 0, 24).replace('fill="#4a3b33"', 'fill="#ffffff" font-weight="bold"')}
  ${label(1080, 780, "Illustrerad karta – ej skalenlig", 0, 16)}
</svg>`;
}

async function writeVariants(svg, name, widths) {
  const buffer = Buffer.from(svg);
  const outBase = fileURLToPath(new URL(name, OUT_DIR));
  await mkdir(dirname(outBase), { recursive: true });
  for (const width of widths) {
    const base = sharp(buffer, { density: 192 }).resize({ width });
    await base.clone().avif({ quality: 55 }).toFile(`${outBase}-${width}.avif`);
    await base.clone().webp({ quality: 78 }).toFile(`${outBase}-${width}.webp`);
  }
}

for (const speaker of speakers) {
  await writeVariants(speakerSvg(speaker), `speakers/${speaker.slug}`, [400, 800]);
}
await writeVariants(mapSvg(), "map/venue-map", [800, 1200]);

console.log("Bilder genererade i img/");
