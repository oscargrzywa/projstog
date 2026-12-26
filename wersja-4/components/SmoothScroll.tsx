"use client";

/**
 * Płynne przewijanie kółkiem myszy (Lenis). Tempo nadal wyznacza użytkownik,
 * strona tylko wygładza skoki kółka. Telefon i touchpad w trybie dotyku mają
 * własny rozpęd, a przy ograniczonym ruchu przewija zwykła przeglądarka.
 * Tam biblioteka w ogóle się nie wczytuje.
 */

import "lenis/dist/lenis.css";

import type Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

let lenis: Lenis | null = null;

/** Gasi rozpęd, zanim stroną zacznie ruszać coś innego. */
export function haltScroll() {
  lenis?.scrollTo(scrollY, { immediate: true, force: true });
}

export function SmoothScroll() {
  const path = usePathname();

  useEffect(() => {
    const wanted = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    let gone = false;
    const sync = () => {
      if (wanted.matches) {
        import("lenis")
          .then(({ default: Smooth }) => {
            if (gone || !wanted.matches) return;
            lenis ??= new Smooth({ autoRaf: true, autoToggle: true, allowNestedScroll: true, anchors: true, lerp: 0.12 });
          })
          .catch(() => {});
      } else {
        lenis?.destroy();
        lenis = null;
      }
    };
    sync();
    wanted.addEventListener("change", sync);
    return () => {
      gone = true;
      wanted.removeEventListener("change", sync);
      lenis?.destroy();
      lenis = null;
    };
  }, []);

  /* Nowa podstrona zaczyna od góry, bez rozpędu z poprzedniej. */
  useEffect(haltScroll, [path]);

  return null;
}
