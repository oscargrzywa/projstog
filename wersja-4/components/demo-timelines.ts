/**
 * Sekwencje przykładów (components/ServiceDemo). Jedna oś czasu na scenkę:
 * najpierw to, co robi klient, potem to, co dzieje się samo.
 * Rusza się tylko transform, opacity i clip-path.
 */

import { gsap } from "gsap";

import type { Demo } from "@/content/demos";

export type DemoTimeline = gsap.core.Timeline;

const SETTLE = "power3.out";

/** Zwrócona funkcja sprząta to, co scenka dołożyła do strony. */
type Build = (tl: gsap.core.Timeline, all: (selector: string) => HTMLElement[]) => void | (() => void);

/* Podział zrzutu na części: góra, prawo, dół, lewo (w %) i wysokość nad projektem. */
const PIECES = [
  [0, 0, 87.8, 0, 26],
  [82, 50, 0, 0, 16],
  [82, 0, 0, 50, 34],
  [38, 44, 43.5, 0, 30],
  [56.5, 44, 18, 0, 52],
  [12.2, 44, 62, 0, 74],
  [12.2, 0, 18, 56, 96],
];

const BUILD: Partial<Record<Demo["kind"], Build>> = {
  /* Telefon odchyla się, strona składa się na nim warstwami i wraca na wprost.
     Potem klient ją przewija i dzwoni, a krok obok zapala się razem z nim. */
  site(tl, all) {
    const steps = all(".site__steps li");
    const [phone] = all(".phone");
    const [face] = all(".phone__screen");
    const [page] = all(".page");
    const parts = [...page.children].flatMap((node) => (node.tagName === "UL" ? [...node.children] : [node]));
    const seen = parts.slice(0, 7);
    const layers = [...seen, ...all(".phone__call")];
    const depth = [16, 44, 70, 40, 18, 28, 38, 58];
    const down = face.clientHeight - page.offsetHeight;
    const wide = phone.parentElement!.clientWidth > 480;
    const DEEP = { overflow: "visible", transformStyle: "preserve-3d" };
    const FLAT = { overflow: "clip", transformStyle: "flat" };

    tl.set([face, page], DEEP, 0)
      .fromTo(steps, { opacity: wide ? 0 : 0.3 }, { opacity: 0.3, duration: 0.5, stagger: 0.12 }, 2.3)
      .fromTo(
        phone,
        { transformPerspective: 1100, rotationX: 4, rotationY: -16, rotation: 0, skewX: 0, z: 0, x: 0, scale: 1 },
        { rotationX: 54, rotationY: 0, rotation: -36, x: wide ? -170 : 0, scale: wide ? 0.94 : 0.8, duration: 1.1, ease: "power3.inOut" },
        0
      )
      .fromTo(parts.slice(7), { opacity: 0 }, { opacity: 0, duration: 0.01 }, 0)
      .fromTo(layers, { opacity: 0 }, { opacity: 1, duration: 0.35, stagger: 0.09 }, 0.55)
      .fromTo(layers, { z: (i) => depth[i] + 150 }, { z: (i) => depth[i], duration: 0.8, stagger: 0.09 }, 0.55)
      .to(phone, { rotationX: 4, rotationY: -16, rotation: 0, x: 0, scale: 1, duration: 1.25, ease: "power3.inOut" }, 2)
      .to(layers, { z: 0, duration: 0.95, ease: "power2.inOut", stagger: 0.03 }, 2.1)
      .set([face, page], FLAT, 3.3)
      .to(parts.slice(7), { opacity: 1, duration: 0.01 }, 3.3)

      .to(steps[0], { opacity: 1, duration: 0.4 }, 2.9)
      .fromTo(all(".gate__wing"), { x: 0 }, { x: -76, duration: 1.2, ease: "power2.inOut" }, 3)
      .to(steps[1], { opacity: 1, duration: 0.4 }, 4.2)
      .fromTo(page, { y: 0 }, { y: down, duration: 1.9, ease: "power2.inOut" }, 4.2)
      .to(steps[2], { opacity: 1, duration: 0.4 }, 6.1)
      .to(all(".phone__call"), { scale: 0.9, duration: 0.14, repeat: 1, yoyo: true, ease: "power1.inOut" }, 6.2)
      .fromTo(
        all(".phone__dial"),
        { clipPath: "circle(0% at 50% 92%)" },
        { clipPath: "circle(130% at 50% 92%)", duration: 0.7, ease: "power2.inOut" },
        6.4
      )
      .fromTo(all(".phone__dial svg"), { rotation: 0 }, { rotation: 14, duration: 0.09, repeat: 9, yoyo: true, ease: "sine.inOut" }, 7)
      .fromTo(
        all(".phone__dial i"),
        { scale: 0.5, opacity: 0.7 },
        { scale: 2.1, opacity: 0, duration: 1.3, stagger: 0.35, ease: "power1.out" },
        7
      );
  },

  /* Impuls biegnie przewodem, a krok zapala się, gdy do niego dotrze. */
  flow(tl, all) {
    const steps = all(".flow li");
    /* Grubość linii nie skaluje się z rysunkiem, więc kreskę też liczymy w pikselach ekranu. */
    const wire = all(".flow__wire")[0];
    const { width, height } = wire.getBoundingClientRect();
    const length = (steps.length > 3 ? 1.5 : 0.75) * width + 0.5 * height;
    tl.fromTo(
      wire.children,
      { strokeDasharray: length, strokeDashoffset: length },
      { strokeDashoffset: 0, duration: steps.length * 0.85, ease: "none" },
      0.3
    ).set(wire.children, { strokeDasharray: "none" });
    steps.forEach((step, i) => {
      const at = 0.2 + i * 0.95;
      tl.fromTo(step, { "--lit": 0 }, { "--lit": 1, duration: 0.45 }, at).fromTo(
        step.querySelectorAll("[data-new]"),
        { opacity: 0, scale: 0.4, transformOrigin: "50% 50%" },
        { opacity: 1, scale: 1, duration: 0.45, ease: "back.out(2)" },
        at + 0.2
      );
    });
  },

  /* Klient pisze, po chwili system odpisuje: kropki, potem treść. */
  chat(tl, all) {
    all(".chat li").forEach((line, i) => {
      const system = line.dataset.from === "firm";
      const [text, dots] = [line.querySelector(".chat__text"), line.querySelector(".chat__dots")];
      tl.fromTo(
        line,
        { opacity: 0, scale: 0.9, y: 10, transformOrigin: system ? "100% 100%" : "0% 100%" },
        { opacity: 1, scale: 1, y: 0, duration: 0.4 },
        i ? "+=0.5" : 0
      );
      if (!system || !dots) return;
      tl.fromTo(text, { opacity: 0 }, { opacity: 1, duration: 0.25 }, "<0.95").fromTo(
        dots,
        { opacity: 1 },
        { opacity: 0, duration: 0.15 },
        "<"
      );
      tl.fromTo(dots.children, { y: 0 }, { y: -4, duration: 0.16, stagger: 0.1, repeat: 1, yoyo: true, ease: "sine.inOut" }, "<-0.8");
    });
  },

  /* Zapytania wpadają, a ostatnie przechodzi z „Nowe" do „Umówione". */
  board(tl, all) {
    const cards = all(".board li");
    const won = cards.at(-1);
    const first = cards[0];
    if (!won || !first) return;
    const from = first.parentElement!.getBoundingClientRect();
    const to = won.getBoundingClientRect();
    tl.fromTo(cards.slice(0, -1), { opacity: 0, y: -14 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.22 })
      .fromTo(
        won,
        { opacity: 0, x: from.left - to.left, y: from.bottom - to.top + 8, backgroundColor: "#1c2a2d", color: "#eef5f4" },
        { opacity: 1, duration: 0.35 }
      )
      .to(won, { x: 0, y: 0, duration: 0.9, ease: "power3.inOut" }, "+=0.35")
      .to(won, { backgroundColor: "#34e12e", color: "#05090b", duration: 0.3 }, "-=0.15");
  },

  /* Ktoś wpisuje pytanie, pojawia się firma, a potem to, co może zrobić. */
  search(tl, all) {
    const query = all(".search__query span");
    const letters = query[0]?.textContent?.length ?? 20;
    const pins = all(".search__map i");
    tl.fromTo(
      query,
      { clipPath: "inset(0 100% 0 0)" },
      { clipPath: "inset(0 0% 0 0)", duration: letters * 0.055, ease: `steps(${letters})` }
    );
    if (pins.length) {
      tl.fromTo(all(".search__map img"), { scale: 1.35 }, { scale: 1, duration: 1.5, ease: "power2.inOut" }, "+=0.1")
        .fromTo(pins, { scale: 0 }, { scale: 1, duration: 0.35, stagger: 0.1, ease: "back.out(2)" }, "<0.7")
        .fromTo(all(".search__map b"), { opacity: 0, y: -46 }, { opacity: 1, y: 0, duration: 0.55, ease: "bounce.out" }, "<0.5");
    }
    tl.fromTo(all(".search__hit"), { opacity: 0, y: 34 }, { opacity: 1, y: 0, duration: 0.55 }, pins.length ? "-=0.1" : "+=0.3")
      .fromTo(all(".search__hit li"), { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.3, stagger: 0.12 }, "-=0.1")
      .to(all(".search__hit li:first-child"), { scale: 0.92, duration: 0.12, repeat: 1, yoyo: true, ease: "power1.inOut" }, "+=0.4");
  },

  plan(tl, all) {
    all(".rows > div").forEach((row, i) => {
      tl.fromTo(row.children, { opacity: 0, x: -12 }, { opacity: 1, x: 0, duration: 0.45, stagger: 0.12 }, i ? "-=0.1" : 0);
    });
  },

  /* Mija miesiąc: dzień po dniu zapala się to, co wtedy zostało zrobione. */
  checks(tl, all) {
    const DAY = 0.075;
    all(".care li").forEach((row) => {
      const days = [...row.querySelectorAll<HTMLElement>("i")];
      let last = 0;
      days.forEach((day, i) => {
        if (day.dataset.on === undefined) return;
        last = i;
        tl.fromTo(day, { "--on": 0, scaleY: 0.4 }, { "--on": 1, scaleY: 1, duration: 0.3 }, 0.2 + i * DAY);
      });
      tl.fromTo(row.querySelector(".care__state"), { opacity: 0, x: 8 }, { opacity: 1, x: 0, duration: 0.35 }, 0.3 + last * DAY).fromTo(
        row.querySelector("path"),
        { strokeDasharray: 18, strokeDashoffset: 18 },
        { strokeDashoffset: 0, duration: 0.35 },
        "<0.1"
      );
    });
  },

  /* Stare zdanie się skreśla, nowe pisze słowo po słowie. */
  rewrite(tl, all) {
    tl.fromTo(all(".rewrite s"), { backgroundSize: "0% 1.5px", opacity: 1 }, { backgroundSize: "100% 1.5px", duration: 1.1, ease: "power1.inOut" }, 0.5)
      .to(all(".rewrite s"), { opacity: 0.7, duration: 0.3 })
      .fromTo(all(".rewrite__word"), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.35, stagger: 0.08 });
  },

  /* Projekt unosi się z ramy, strona składa się na nim z części i wraca na miejsce.
     Części to wycinki tego samego zrzutu, dokładane tylko na czas ruchu. */
  work(tl, all) {
    const [stage] = all(".demo__stage");
    const [shot] = all(".demo__shot img");
    const layer = document.createElement("div");
    layer.className = "demo__pieces";
    layer.setAttribute("aria-hidden", "true");
    const pieces = PIECES.map(() => {
      const piece = shot.cloneNode() as HTMLImageElement;
      piece.alt = "";
      piece.loading = "eager";
      return piece;
    });
    layer.append(...pieces);
    stage.append(layer);
    const size = stage.clientWidth / 512;
    const depth = (i: number) => PIECES[i][4] * size;
    /* Na koniec części zachodzą na siebie o włos, żeby nie było widać łączeń. */
    const cut = (round: number, lap: number) => (i: number) =>
      `inset(${PIECES[i].slice(0, 4).map((side) => `${Math.max(0, side - lap)}%`).join(" ")} round ${round}px)`;

    tl.fromTo(shot, { opacity: 0 }, { opacity: 0, duration: 0.01 }, 0)
      .fromTo(
        layer,
        { opacity: 1, transformPerspective: 1300, rotationX: 0, rotation: 0, scale: 1, yPercent: 0 },
        { rotationX: 52, rotation: -30, scale: 0.74, yPercent: 7, duration: 1.2, ease: "power3.inOut" },
        0
      )
      .fromTo(pieces, { opacity: 0 }, { opacity: 1, duration: 0.4, stagger: 0.12 }, 0.6)
      .fromTo(pieces, { z: (i) => depth(i) + 130 * size }, { z: depth, duration: 0.9, stagger: 0.12 }, 0.6)
      .fromTo(pieces, { clipPath: cut(10, 0) }, { clipPath: cut(0, 0.4), duration: 0.5, ease: "none" }, 2.9)
      .to(pieces, { z: 0, duration: 1.1, ease: "power2.inOut", stagger: 0.04 }, 2.4)
      .to(layer, { rotationX: 0, rotation: 0, scale: 1, yPercent: 0, duration: 1.4, ease: "power3.inOut" }, 2.4)
      .set(shot, { opacity: 1 }, 3.85)
      .set(layer, { opacity: 0 }, 3.9);
    return () => layer.remove();
  },
};

export function buildDemo(node: HTMLElement, kind: Demo["kind"]) {
  const timeline = gsap.timeline({ paused: true, defaults: { ease: SETTLE } });
  const context = gsap.context(() => {
    const clean = BUILD[kind]?.(timeline, (selector) => [...node.querySelectorAll<HTMLElement>(selector)]);
    /* Stan początkowy ustawiamy, zanim scenka wjedzie na ekran. */
    timeline.progress(1).progress(0);
    return clean;
  }, node);
  return {
    timeline,
    revert: () => {
      timeline.revert();
      context.revert();
    },
  };
}
