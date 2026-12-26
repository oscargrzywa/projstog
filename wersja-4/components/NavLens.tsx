"use client";

/**
 * Załamanie światła w kapsule nawigacji: treść przejeżdżająca pod paskiem
 * wygina się przy jego krawędzi, jak pod grubym szkłem.
 *
 * Mapa przesunięć trafia do filtra SVG, a pasek dostaje go przez zmienną
 * `--lens` (nav.css). `url()` w `backdrop-filter` umie tylko Chromium, więc
 * w Safari i Firefoksie zmienna nie powstaje i zostaje samo rozmycie.
 *
 * Sposób liczenia mapy: github.com/xenitV1/liquid-glass-skill (MIT).
 */

import { useEffect, useRef } from "react";

const ID = "nav-lens";
/** Szerokość wygiętego pasa przy krawędzi i największe przesunięcie, w px. */
const BEZEL = 18;
const PULL = 26;
/** Kapsuła zwęża się przy przewijaniu. Mapę liczymy raz, gdy stanie. */
const SETTLE_MS = 160;

/** Czerwony = przesunięcie w poziomie, zielony = w pionie, 128 = bez zmian. */
function drawMap(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) return null;

  const image = context.createImageData(width, height);
  const radius = height / 2;
  const straight = width / 2 - radius;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const px = x + 0.5 - width / 2;
      const py = y + 0.5 - radius;
      /* Odległość od osi kapsuły: na prostym odcinku liczy się tylko pion. */
      const dx = Math.sign(px) * Math.max(0, Math.abs(px) - straight);
      const reach = Math.hypot(dx, py) || 1;
      const edge = Math.min(1, Math.max(0, 1 - (radius - reach) / BEZEL));
      const bend = (edge * edge * (3 - 2 * edge)) ** 1.6;
      const at = (y * width + x) * 4;
      image.data[at] = 128 - (dx / reach) * bend * 127;
      image.data[at + 1] = 128 - (py / reach) * bend * 127;
      image.data[at + 2] = 128;
      image.data[at + 3] = 255;
    }
  }

  context.putImageData(image, 0, 0);
  return canvas.toDataURL();
}

export function NavLens() {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = ref.current;
    const header = svg?.closest("header");
    const bar = header?.querySelector<HTMLElement>(".site-nav__bar");
    if (!svg || !header || !bar) return;

    const brands = (navigator as { userAgentData?: { brands: { brand: string }[] } }).userAgentData?.brands;
    if (!brands?.some(({ brand }) => brand === "Chromium")) return;
    if (matchMedia("(prefers-reduced-transparency: reduce)").matches) return;

    const filter = svg.querySelector("filter")!;
    const picture = svg.querySelector("feImage")!;
    let timer = 0;
    let drawn = "";

    const draw = () => {
      if (header.dataset.scrolled !== "true") return;
      const { offsetWidth: width, offsetHeight: height } = bar;
      const size = `${width}x${height}`;
      if (size !== drawn) {
        const map = drawMap(width, height);
        if (!map) return;
        for (const node of [filter, picture]) {
          node.setAttribute("width", String(width));
          node.setAttribute("height", String(height));
        }
        picture.setAttribute("href", map);
        drawn = size;
      }
      bar.style.setProperty("--lens", `url(#${ID})`);
    };

    const observer = new ResizeObserver(() => {
      bar.style.removeProperty("--lens");
      clearTimeout(timer);
      timer = window.setTimeout(draw, SETTLE_MS);
    });
    observer.observe(bar);

    return () => {
      observer.disconnect();
      clearTimeout(timer);
      bar.style.removeProperty("--lens");
    };
  }, []);

  return (
    <svg ref={ref} aria-hidden="true" width="0" height="0" className="pointer-events-none absolute">
      <filter id={ID} x="0" y="0" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
        <feImage x="0" y="0" preserveAspectRatio="none" result="map" />
        <feDisplacementMap in="SourceGraphic" in2="map" scale={PULL * 2} xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  );
}
