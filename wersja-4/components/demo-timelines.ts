/**
 * Sekwencje przykładów (components/ServiceDemo). Jedna oś czasu na scenkę:
 * najpierw to, co robi klient, potem to, co dzieje się samo.
 * Rusza się tylko transform, opacity i clip-path.
 */

import { gsap } from "gsap";

import type { Demo } from "@/content/demos";

export type DemoTimeline = gsap.core.Timeline;

const SETTLE = "power3.out";

type Build = (tl: gsap.core.Timeline, all: (selector: string) => HTMLElement[]) => void;

const BUILD: Partial<Record<Demo["kind"], Build>> = {
  /* Impuls dochodzi do kroku i dopiero wtedy krok się zapala. */
  flow(tl, all) {
    const steps = all(".flow li");
    tl.set(steps, { "--wire": 0, "--dot": 0.25 }, 0);
    steps.forEach((step, i) => {
      tl.addLabel(`krok${i}`)
        .fromTo(step.children, { opacity: 0.22, x: -8 }, { opacity: 1, x: 0, duration: 0.45, stagger: 0.07 })
        .to(step, { "--dot": 1, duration: 0.3 }, "<");
      if (i < steps.length - 1) tl.to(step, { "--wire": 1, duration: 0.55, ease: "power2.inOut" }, "<0.2");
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
    tl.fromTo(
      query,
      { clipPath: "inset(0 100% 0 0)" },
      { clipPath: "inset(0 0% 0 0)", duration: letters * 0.055, ease: `steps(${letters})` }
    )
      .fromTo(all(".search__hit"), { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.55 }, "+=0.3")
      .fromTo(all(".search__hit li"), { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.3, stagger: 0.12 }, "-=0.1")
      .to(all(".search__hit li:first-child"), { scale: 0.92, duration: 0.12, repeat: 1, yoyo: true, ease: "power1.inOut" }, "+=0.4");
  },

  plan(tl, all) {
    all(".rows > div").forEach((row, i) => {
      tl.fromTo(row.children, { opacity: 0, x: -12 }, { opacity: 1, x: 0, duration: 0.45, stagger: 0.12 }, i ? "-=0.1" : 0);
    });
  },

  /* Kolejne rzeczy same się odhaczają. */
  checks(tl, all) {
    all(".rows > div").forEach((row, i) => {
      tl.fromTo(row.querySelector("dd"), { opacity: 0 }, { opacity: 1, duration: 0.25 }, i ? "+=0.15" : 0.3).fromTo(
        row.querySelector("path"),
        { strokeDasharray: 18, strokeDashoffset: 18 },
        { strokeDashoffset: 0, duration: 0.35 },
        "<"
      );
    });
  },

  /* Stare zdanie się skreśla, nowe pisze słowo po słowie. */
  rewrite(tl, all) {
    tl.fromTo(all(".rewrite s"), { backgroundSize: "0% 1.5px", opacity: 1 }, { backgroundSize: "100% 1.5px", duration: 1.1, ease: "power1.inOut" }, 0.5)
      .to(all(".rewrite s"), { opacity: 0.7, duration: 0.3 })
      .fromTo(all(".rewrite__word"), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.35, stagger: 0.08 });
  },

  /* Strona „buduje się" od góry, za świecącą linią. */
  work(tl, all) {
    tl.fromTo(all(".demo__shot img"), { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 1.5, ease: "power2.inOut" }, 0)
      .fromTo(all(".demo__scan"), { opacity: 1, yPercent: -100 }, { yPercent: 0, duration: 1.5, ease: "power2.inOut" }, 0)
      .to(all(".demo__scan"), { opacity: 0, duration: 0.3 });
  },
};

export function buildDemo(node: HTMLElement, kind: Demo["kind"]) {
  const timeline = gsap.timeline({ paused: true, defaults: { ease: SETTLE } });
  const context = gsap.context(() => {
    BUILD[kind]?.(timeline, (selector) => [...node.querySelectorAll<HTMLElement>(selector)]);
    /* Stan początkowy ustawiamy, zanim scenka wjedzie na ekran. */
    timeline.progress(1).progress(0);
  }, node);
  return {
    timeline,
    revert: () => {
      timeline.revert();
      context.revert();
    },
  };
}
