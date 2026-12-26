"use client";

/**
 * Pierwsze ujęcie. Ze sceną 3D sekcja jest wyższa od ekranu: przewijanie
 * prowadzi kamerę przez szklany znak prosto do realizacji. Bez sceny stoi tu
 * ten sam kadr jako obraz.
 */

import Image from "next/image";
import { useEffect, useRef, type ReactNode } from "react";

export function Hero({ title, children }: { title: string; children: ReactNode }) {
  const hero = useRef<HTMLElement>(null);
  const text = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    const render = () => {
      frame = 0;
      if (!hero.current || !text.current) return;
      const live = document.documentElement.dataset.stage === "live";
      const box = hero.current.getBoundingClientRect();
      const dive = live ? Math.min(1, Math.max(0, -box.top / Math.max(1, box.height - innerHeight))) : 0;
      text.current.style.setProperty("--dive", dive.toFixed(3));
      text.current.inert = dive > 0.28;
    };
    const request = () => {
      frame ||= requestAnimationFrame(render);
    };
    request();
    addEventListener("scroll", request, { passive: true });
    addEventListener("stage:change", request);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", request);
      removeEventListener("stage:change", request);
    };
  }, []);

  return (
    <section ref={hero} data-dive data-nav-overlay className="hero">
      <div className="hero__view">
        <Image
          src="/img/kadr-otwarcie.webp"
          alt=""
          width={1400}
          height={1100}
          sizes="100vw"
          loading="eager"
          fetchPriority="high"
          className="hero__poster"
        />
        <div data-mark="still" aria-hidden="true" className="mark-slot hero__slot" />
        <div ref={text} className="hero__text">
          <h1 className="max-w-[12ch] text-hero leading-[0.94] tracking-[-0.045em] lg:max-w-none">{title}</h1>
          <div className="mt-6 max-w-[27rem] lg:mt-0 lg:shrink-0 lg:pb-2">{children}</div>
        </div>
      </div>
    </section>
  );
}
