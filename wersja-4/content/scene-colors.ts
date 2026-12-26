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

/* --- Światło strony bez sceny 3D, czyli na telefonie ----------------------- */

/** Barwy sekcji (`data-light`). Te same odcienie co na stronach klientów. */
export const PAGE_LIGHT = {
  green: "#0b5a37",
  night: "#22307a",
  river: "#0b4f63",
  copper: "#6b3a18",
};

/** Obszar oferty świeci swoim kolorem, tak samo na głównej i na podstronie. */
export const AREA_LIGHT: Record<string, string> = {
  "strony-i-sklepy": PAGE_LIGHT.green,
  "sztuczna-inteligencja": PAGE_LIGHT.night,
  "marketing-i-widocznosc": PAGE_LIGHT.river,
  "opieka-i-wsparcie": PAGE_LIGHT.copper,
};

/* Na telefonie tekst leży wprost na kolorze, więc jasny kolor przyciemniamy,
   aż drobny tekst będzie miał kontrast 4,5:1. */
const BRIGHTEST = 0.08;

/** Kolor strony klienta jako tło pod tekst. */
export function pageLight(tone: string) {
  const parts = [1, 3, 5].map((at) => toLinear(parseInt(tone.slice(at, at + 2), 16) / 255));
  const bright = parts[0] * 0.2126 + parts[1] * 0.7152 + parts[2] * 0.0722;
  const scale = Math.min(1, BRIGHTEST / bright);
  return `#${parts.map((value) => Math.round(toScreen(value * scale) * 255).toString(16).padStart(2, "0")).join("")}`;
}
