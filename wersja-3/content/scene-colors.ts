/** Barwy strony klienta: tło sceny i tekst na nim. Klucz = slug realizacji.
    Nowa realizacja bez wpisu dostaje `FALLBACK`. */
export type SceneColors = { bg: string; fg: string };

const FALLBACK: SceneColors = { bg: "#a9c8ff", fg: "#0b2318" };

const COLORS: Record<string, SceneColors> = {
  skalniak24: { bg: "#b9d532", fg: "#17392b" },
  "uszczelki-podkladki": { bg: "#262223", fg: "#ee9a69" },
  saunomors: { bg: "#f59b1e", fg: "#0b1d30" },
  "finanse-szelagowski": { bg: "#3b2372", fg: "#ffffff" },
  apartsea: { bg: "#0f4c5f", fg: "#f6dfb4" },
  "moja-gruzja": { bg: "#d8b277", fg: "#16202b" },
  landrew: { bg: "#15124f", fg: "#f0c419" },
};

export const sceneColors = (slug: string) => COLORS[slug] ?? FALLBACK;
