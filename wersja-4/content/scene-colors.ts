/**
 * Kolor dominujący na stronie klienta, zmierzony z kadru w
 * `public/img/portfolio/` (odcień o największym udziale barwy, bez bieli
 * i szarości). Klucz = slug.
 *
 * Nowa realizacja: wpisz kolor prosto z jej strony, światło sceny policzy się
 * samo. Bez wpisu świeci kolorem marki.
 */
const TONES: Record<string, string> = {
  skalniak24: "#2a5039", // ciemna zieleń banera
  "uszczelki-podkladki": "#864526", // miedź
  saunomors: "#9a5d1a", // drewno i pomarańcz napisu
  "finanse-szelagowski": "#291a5e", // fiolet
  apartsea: "#0e374c", // morski granat
  "moja-gruzja": "#4e5b39", // oliwkowa zieleń winogron
  landrew: "#191840", // granat
};

const BRAND = { tone: "#04321e", light: "#0c5b3a" };

/* Tyle wpisanego światła zostaje na ścianie sceny tuż obok ekranu realizacji
   (stage/scene.ts: 0,62 × jasność 0,5 × odległość od środka światła). */
const ON_WALL = 0.24;

const toLinear = (value: number) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
const toScreen = (value: number) => (value <= 0.0031308 ? value * 12.92 : 1.055 * value ** (1 / 2.4) - 0.055);

/** Światło, które na ścianie sceny daje podany kolor. */
function lightFor(tone: string) {
  const wanted = [1, 3, 5].map((at) => toLinear(parseInt(tone.slice(at, at + 2), 16) / 255) / ON_WALL);
  /* Jasny kolor przyciemniamy w całości, inaczej zmieniłby odcień. */
  const scale = 1 / Math.max(1, ...wanted);
  return `#${wanted
    .map((value) => Math.round(toScreen(value * scale) * 255).toString(16).padStart(2, "0"))
    .join("")}`;
}

/** `tone` to kolor strony klienta, `light` to światło sceny 3D. */
export function sceneColors(slug: string) {
  const tone = TONES[slug];
  return tone ? { tone, light: lightFor(tone) } : BRAND;
}
