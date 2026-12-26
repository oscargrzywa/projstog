"use client";

/**
 * Odgrywa przykład usługi krok po kroku, raz, gdy wjedzie na ekran. Potem stoi.
 * Można go puścić ponownie przyciskiem. HTML z serwera ma od razu stan końcowy,
 * więc bez JS i przy ograniczonym ruchu widać gotową scenkę.
 *
 * GSAP dogrywa się dopiero, gdy klient zbliża się do pierwszego przykładu.
 */

import { useEffect, useRef, useState, type ReactNode } from "react";

import type { Demo } from "@/content/demos";

import type { DemoTimeline } from "./demo-timelines";

export function DemoPlayer({
  kind,
  caption,
  replay,
  className,
  children,
}: {
  kind: Demo["kind"];
  caption: ReactNode;
  replay: string;
  className: string;
  children: ReactNode;
}) {
  const figure = useRef<HTMLElement>(null);
  const timeline = useRef<DemoTimeline | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const node = figure.current;
    if (!node || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let gone = false;
    let revert = () => {};
    let visible = false;
    let started = false;

    const start = () => {
      if (started || !visible || !timeline.current) return;
      started = true;
      timeline.current.play(0);
    };
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        import("./demo-timelines")
          .then(({ buildDemo }) => {
            if (gone) return;
            const demo = buildDemo(node, kind);
            revert = demo.revert;
            timeline.current = demo.timeline;
            setReady(true);
            start();
          })
          .catch(() => {});
      },
      { rootMargin: "100% 0px" }
    );
    const seen = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) start();
      },
      { threshold: 0.55 }
    );
    near.observe(node);
    seen.observe(node);
    return () => {
      gone = true;
      near.disconnect();
      seen.disconnect();
      timeline.current = null;
      revert();
    };
  }, [kind]);

  return (
    <figure ref={figure} className={className}>
      {children}
      <figcaption>
        <span>{caption}</span>
        {ready && (
          <button type="button" aria-label={replay} className="demo__replay hit" onClick={() => timeline.current?.restart()}>
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M4 10a6 6 0 1 0 2-4.5M6 2.5v3.2h3.2" />
            </svg>
          </button>
        )}
      </figcaption>
    </figure>
  );
}
