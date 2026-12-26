"use client";

/**
 * Reakcja przycisków na mysz — jeden nasłuch dla wszystkich `.fill`.
 *
 * Ustawia tylko trzy zmienne CSS, cały wygląd jest w `app/globals.css`:
 * - `--side`   z której strony kursor wszedł albo wyszedł (−1 lewa, 1 prawa),
 * - `--lean-x`, `--lean-y`   gdzie jest względem środka, od −1 do 1.
 *
 * Bez tego skryptu, na dotyku i z klawiatury przyciski działają tak samo,
 * światło wjeżdża wtedy zawsze z lewej.
 */

import { useEffect } from "react";

/* Szeroki przycisk pochyla się mniej, inaczej jego końce uciekają za daleko. */
const FULL_LEAN_WIDTH = 260;

/* Tyle światło wyjeżdża z przycisku (przejście `.fill::before`). */
const LIGHT_MS = 460;

const clamp = (value: number) => Math.max(-1, Math.min(1, value));

function offset(button: HTMLElement, event: PointerEvent) {
  const box = button.getBoundingClientRect();
  return {
    x: clamp((event.clientX - box.left - box.width / 2) / (box.width / 2)),
    y: clamp((event.clientY - box.top - box.height / 2) / (box.height / 2)),
  };
}

export function ButtonLight() {
  useEffect(() => {
    const left = new WeakMap<HTMLElement, number>();
    let button: HTMLElement | null = null;
    let last: PointerEvent | null = null;
    let frame = 0;

    const lean = () => {
      frame = 0;
      if (!button || !last) return;
      const { x, y } = offset(button, last);
      const reach = Math.min(1, FULL_LEAN_WIDTH / button.offsetWidth);
      button.style.setProperty("--lean-x", (x * reach).toFixed(3));
      button.style.setProperty("--lean-y", y.toFixed(3));
    };

    const leave = (event: PointerEvent) => {
      if (!button) return;
      button.style.setProperty("--side", offset(button, event).x < 0 ? "-1" : "1");
      left.set(button, event.timeStamp);
      button = null;
    };

    const enter = (next: HTMLElement, event: PointerEvent) => {
      button = next;
      /* Światło, które jeszcze wyjeżdża, po prostu zawraca. Spoczywające
         przestawiamy na stronę kursora bez animacji. Czas liczymy sami:
         `getAnimations()` przelicza style i samo uruchamia przejście. */
      if (event.timeStamp - (left.get(next) ?? -LIGHT_MS) < LIGHT_MS) return;
      next.style.setProperty("--side", offset(next, event).x < 0 ? "-1" : "1");
      next.dataset.light = "off";
      void getComputedStyle(next, "::before").transform;
      delete next.dataset.light;
    };

    const over = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const next = event.target instanceof Element ? event.target.closest<HTMLElement>(".fill") : null;
      if (next === button) return;
      leave(event);
      if (next) enter(next, event);
    };

    const move = (event: PointerEvent) => {
      if (!button) return;
      last = event;
      frame ||= requestAnimationFrame(lean);
    };

    const root = document.documentElement;
    document.addEventListener("pointerover", over, { passive: true });
    document.addEventListener("pointermove", move, { passive: true });
    root.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("pointerover", over);
      document.removeEventListener("pointermove", move);
      root.removeEventListener("pointerleave", leave);
    };
  }, []);

  return null;
}
