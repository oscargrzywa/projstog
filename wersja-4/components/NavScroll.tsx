"use client";

/**
 * Stan przewinięcia nagłówka — ustawia na <header> dwa atrybuty:
 * - `data-scrolled` — pasek zamienia się w kapsułę,
 * - `data-hidden` — kamera leci przez szklany znak (sekcja `[data-dive]`
 *   ze sceną 3D), więc pasek schodzi z kadru i wraca przy realizacjach.
 *
 * Renderuje tylko pusty, ukryty znacznik, z którego sięga do najbliższego
 * <header>. Cała reszta nawigacji zostaje Server Componentem, a wygląd
 * obu stanów żyje w CSS (components/nav.css).
 *
 * Listener pasywny + jeden odczyt na klatkę (rAF).
 */

import { useEffect, useRef } from "react";

// Po tylu pikselach pasek zamienia się w kapsułę.
const THRESHOLD = 32;

// Koniec przelotu — w tym samym miejscu scena gasi znak (stage/scene.ts).
const DIVE_END = 0.97;

function isDiving() {
  if (document.documentElement.dataset.stage !== "live") return false;
  const box = document.querySelector("[data-dive]")?.getBoundingClientRect();
  if (!box) return false;
  return -box.top / Math.max(1, box.height - innerHeight) < DIVE_END;
}

export function NavScroll() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const header = ref.current?.closest("header");
    if (!header) return;

    let frame = 0;

    const update = () => {
      frame = 0;
      const scrolled = window.scrollY > THRESHOLD;
      header.dataset.scrolled = String(scrolled);
      header.dataset.hidden = String(scrolled && isDiving());
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    // Odświeżenie w połowie strony — stan od razu właściwy, a przejścia
    // (CSS: `.site-nav[data-ready]`) włączamy dopiero, gdy ten stan jest już
    // narysowany — pasek nie animuje się do kapsuły przy ładowaniu.
    update();
    let ready = requestAnimationFrame(() => {
      ready = requestAnimationFrame(() => (header.dataset.ready = ""));
    });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("stage:change", onScroll);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("stage:change", onScroll);
      cancelAnimationFrame(frame);
      cancelAnimationFrame(ready);
    };
  }, []);

  return <span ref={ref} hidden />;
}
