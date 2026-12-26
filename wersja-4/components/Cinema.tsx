"use client";

/**
 * Realizacje. Ze sceną 3D: ekrany stoją w przestrzeni, a przewijanie w dół
 * przesuwa je w bok (stage/scene.ts). Bez sceny: te same realizacje jedna
 * pod drugą, ze zwykłymi obrazami.
 */

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";

import type { WorkItem } from "@/components/WorkTile";
import { reel } from "@/lib/reel";
import { tidy } from "@/lib/typography";

import "./cinema.css";

export function Cinema({
  items,
  heading,
  open,
  all,
}: {
  items: (WorkItem & { tone: string; light: string })[];
  heading: string;
  open: string;
  all: { label: string; href: string };
}) {
  const section = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const node = section.current;
    if (!node) return;
    const scenes = [...node.querySelectorAll<HTMLElement>(".shot")];
    let frame = 0;
    const render = () => {
      frame = 0;
      if (document.documentElement.dataset.stage !== "live") {
        scenes.forEach((scene) => {
          scene.style.removeProperty("--seen");
          scene.inert = false;
        });
        return;
      }
      const { position } = reel(node, scenes.length);
      /* Pierwsza nazwa pojawia się, gdy kamera przeleci przez znak. */
      const arrived = Math.max(0, 1 - (Math.max(0, node.getBoundingClientRect().top) / innerHeight) * 4);
      scenes.forEach((scene, k) => {
        const seen = Math.max(0, 1 - Math.abs(k - position) * 2.6) * arrived;
        scene.style.setProperty("--seen", seen.toFixed(3));
        scene.style.setProperty("--shift", (k - position).toFixed(3));
        scene.inert = seen < 0.5;
      });
      setCurrent(Math.round(position));
    };
    const request = () => {
      frame ||= requestAnimationFrame(render);
    };
    request();
    addEventListener("scroll", request, { passive: true });
    addEventListener("resize", request);
    addEventListener("stage:change", request);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", request);
      removeEventListener("resize", request);
      removeEventListener("stage:change", request);
    };
  }, []);

  function goTo(index: number) {
    const node = section.current;
    if (!node) return;
    const top = node.getBoundingClientRect().top + scrollY;
    scrollTo({ top: top + ((node.offsetHeight - innerHeight) * index) / (items.length - 1), behavior: "instant" });
  }

  return (
    <section ref={section} data-cinema className="cinema" style={{ "--count": items.length } as CSSProperties}>
      <h2 className="cinema__heading">{heading}</h2>
      <div className="cinema__stage">
        {items.map((item) => (
          <article
            key={item.slug}
            className="shot"
            data-screen={item.cover?.src}
            data-tint={item.light}
            style={{ "--tone": item.tone, "--word": Math.max(...item.name.split(" ").map((word) => word.length)) } as CSSProperties}
          >
            <Link href={item.href} className="shot__link">
              {item.cover && (
                <Image
                  src={item.cover.src}
                  alt={item.cover.alt}
                  width={item.cover.width}
                  height={item.cover.height}
                  sizes="92vw"
                  className="shot__image"
                />
              )}
              <span className="shot__text">
                <h3 className="shot__name">{item.name}</h3>
                <span className="shot__industry">{tidy(item.industry)}</span>
                <span className="shot__open">{open}</span>
              </span>
            </Link>
          </article>
        ))}
        <ol className="cinema__index">
          {items.map((item, index) => (
            <li key={item.slug}>
              <button type="button" aria-current={index === current ? "step" : undefined} onClick={() => goTo(index)}>
                {item.name}
              </button>
            </li>
          ))}
          <li>
            <Link href={all.href}>{all.label}</Link>
          </li>
        </ol>
      </div>
      <Link href={all.href} className="cinema__all btn btn--line fill">
        {all.label}
      </Link>
    </section>
  );
}
