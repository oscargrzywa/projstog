/** Kolor światła realizacji, wzięty z barw strony klienta. Klucz = slug.
    Nowa realizacja bez wpisu świeci kolorem marki. */
const LIGHTS: Record<string, string> = {
  skalniak24: "#7f9c12",
  "uszczelki-podkladki": "#c2622b",
  saunomors: "#e08a12",
  "finanse-szelagowski": "#6a3fd0",
  apartsea: "#1787a6",
  "moja-gruzja": "#a87a34",
  landrew: "#3a35c9",
};

export const sceneColors = (slug: string) => ({ light: LIGHTS[slug] ?? "#0c5b3a" });
