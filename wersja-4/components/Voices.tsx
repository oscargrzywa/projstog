"use client";

/**
 * Karuzela opinii bez początku i końca. Karty stoją na pętli: każda dostaje
 * miejsce po tej stronie środka, po której ma bliżej, więc niczego nie trzeba
 * powielać w HTML-u. Bez JS zostaje zwykła lista przewijana w bok.
 *
 * Przechodzi dalej sama, a staje pod kursorem, przy fokusie i poza ekranem.
 * Gdy ktoś przesunie ją sam, dalej prowadzi już tylko on.
 */

import { useEffect, useRef, type ReactNode } from "react";

import { clamp } from "@/lib/reel";

const DWELL = 5500;

type Labels = { list: string; previous: string; next: string };

export function Voices({ labels, children }: { labels: Labels; children: ReactNode }) {
  const strip = useRef<HTMLUListElement>(null);
  const move = useRef<(by: number) => void>(() => {});

  useEffect(() => {
    const list = strip.current;
    if (!list) return;
    const cards = [...list.children] as HTMLElement[];
    const count = cards.length;
    if (count < 3) return;

    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let step = 1;
    let position = 0;
    let target = 0;
    let speed = 0;
    let frame = 0;
    let last = 0;
    let seen = false;
    let hovered = false;
    let taken = false;
    let rested = performance.now();
    let hold: { id: number; x: number; from: number; lastX: number; lastT: number; flick: number; moved: boolean } | null = null;

    /* Pozycja liczona w kartach, więc zmiana szerokości okna nic nie psuje. */
    const place = () => {
      cards.forEach((card, i) => {
        const off = ((((i - position + count / 2) % count) + count) % count) - count / 2;
        const side = clamp(Math.abs(off)) * Math.sign(off);
        const far = Math.abs(off) * step > innerWidth / 2 + step;
        card.style.visibility = far ? "hidden" : "";
        card.style.transform = `translateX(${(off - i) * step}px)`;
        const face = card.firstElementChild as HTMLElement;
        face.style.transform = `translateZ(${-120 * Math.abs(side)}px) rotateY(${26 * side}deg)`;
        face.style.opacity = String(1 - 0.4 * Math.abs(side));
        card.toggleAttribute("data-on", Math.abs(off) < 0.5);
      });
    };
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      if (!hold?.moved) {
        /* Sprężyna bez odbicia. Zachowuje prędkość, gdy cel zmieni się w biegu. */
        const pull = 90;
        speed += (pull * (target - position) - 2 * Math.sqrt(pull) * speed) * dt;
        position += speed * dt;
        if (calm.matches || (Math.abs(target - position) < 0.0005 && Math.abs(speed) < 0.002)) {
          position = target;
          speed = 0;
          frame = 0;
          place();
          return;
        }
      }
      place();
      frame = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const go = (to: number) => {
      target = to;
      rested = performance.now();
      wake();
    };
    const turn = (by: number) => go(Math.round(target) + by);
    move.current = (by) => {
      taken = true;
      turn(by);
    };

    const measure = () => {
      list.scrollLeft = 0;
      step = cards[1].offsetLeft - cards[0].offsetLeft;
      place();
    };

    const down = (event: PointerEvent) => {
      if (event.button !== 0) return;
      hold = { id: event.pointerId, x: event.clientX, from: position, lastX: event.clientX, lastT: event.timeStamp, flick: 0, moved: false };
    };
    const drag = (event: PointerEvent) => {
      if (!hold || event.pointerId !== hold.id) return;
      if (!hold.moved) {
        if (Math.abs(event.clientX - hold.x) < 6) return;
        hold.moved = true;
        taken = true;
        hold.x = event.clientX;
        hold.from = position;
        list.setPointerCapture(event.pointerId);
        list.dataset.held = "";
      }
      position = hold.from - (event.clientX - hold.x) / step;
      const time = Math.max(1, event.timeStamp - hold.lastT);
      hold.flick = hold.flick * 0.5 - ((event.clientX - hold.lastX) / step / time) * 1000 * 0.5;
      hold.lastX = event.clientX;
      hold.lastT = event.timeStamp;
      wake();
    };
    const drop = (event: PointerEvent) => {
      if (!hold || event.pointerId !== hold.id) return;
      const { moved, flick, lastT } = hold;
      hold = null;
      delete list.dataset.held;
      if (!moved) return;
      /* Rzut niesie dalej niż samo przeciągnięcie, postój przed puszczeniem nie. */
      speed = event.timeStamp - lastT > 80 ? 0 : Math.max(-9, Math.min(9, flick));
      go(Math.round(position + speed * 0.22));
    };
    /* Link pod przeciąganą kartą nie ma się otworzyć. */
    const click = (event: MouseEvent) => {
      if (Math.abs(target - position) > 0.02) event.preventDefault();
    };
    const wheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      taken = true;
      position += event.deltaX / step;
      speed = 0;
      go(Math.round(position));
    };
    const keys = (event: KeyboardEvent) => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      move.current(event.key === "ArrowRight" ? 1 : -1);
    };
    /* Fokus na linku w bocznej karcie sprowadza ją na środek. */
    const focus = (event: FocusEvent) => {
      const index = cards.findIndex((card) => card.contains(event.target as Node));
      if (index < 0 || hold) return;
      const off = ((((index - target + count / 2) % count) + count) % count) - count / 2;
      go(Math.round(target + off));
    };
    const enter = (event: PointerEvent) => (hovered = event.pointerType === "mouse");
    const leave = () => {
      hovered = false;
      rested = performance.now();
    };

    const timer = setInterval(() => {
      const busy = hovered || hold || !seen || taken || calm.matches || document.hidden;
      if (busy || list.matches(":focus-visible, :has(:focus-visible)")) rested = performance.now();
      else if (performance.now() - rested > DWELL) turn(1);
    }, 250);

    const sizes = new ResizeObserver(measure);
    const view = new IntersectionObserver(([entry]) => (seen = entry.isIntersecting), { threshold: 0.4 });
    list.dataset.live = "";
    /* Pierwszy pomiar robi obserwator, zanim karty się pokażą. */
    sizes.observe(list);
    view.observe(list);
    list.addEventListener("pointerdown", down);
    list.addEventListener("pointermove", drag);
    list.addEventListener("pointerup", drop);
    list.addEventListener("pointercancel", drop);
    list.addEventListener("pointerenter", enter);
    list.addEventListener("pointerleave", leave);
    list.addEventListener("click", click, true);
    list.addEventListener("wheel", wheel, { passive: false });
    list.addEventListener("keydown", keys);
    list.addEventListener("focusin", focus);
    return () => {
      cancelAnimationFrame(frame);
      clearInterval(timer);
      sizes.disconnect();
      view.disconnect();
      list.removeEventListener("pointerdown", down);
      list.removeEventListener("pointermove", drag);
      list.removeEventListener("pointerup", drop);
      list.removeEventListener("pointercancel", drop);
      list.removeEventListener("pointerenter", enter);
      list.removeEventListener("pointerleave", leave);
      list.removeEventListener("click", click, true);
      list.removeEventListener("wheel", wheel);
      list.removeEventListener("keydown", keys);
      list.removeEventListener("focusin", focus);
    };
  }, []);

  return (
    <div>
      <ul ref={strip} className="voices" tabIndex={0} aria-label={labels.list} onDragStart={(event) => event.preventDefault()}>
        {children}
      </ul>
      <div className="voices__nav">
        <button type="button" className="fill glass-chip" aria-label={labels.previous} onClick={() => move.current(-1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M14.5 5.5L8 12l6.5 6.5" />
          </svg>
        </button>
        <button type="button" className="fill glass-chip" aria-label={labels.next} onClick={() => move.current(1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9.5 5.5L16 12l-6.5 6.5" />
          </svg>
        </button>
      </div>
    </div>
  );
}
