"use client";

/**
 * Realizacje jako pełnoekranowe sceny, każda w kolorze strony klienta.
 *
 * Komputer: przewijanie w dół przesuwa sceny w bok. Cały stan wynika
 * z pozycji strony, nic nie przechwytuje kółka, więc działa też spacja,
 * pasek przewijania, odświeżenie i powrót.
 * Telefon, ograniczony ruch, brak JS: te same sceny idą jedna pod drugą.
 */

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";

import type { WorkItem } from "@/components/WorkTile";
import type { SceneColors } from "@/content/scene-colors";

import { tidy } from "@/lib/typography";

import "./scenes.css";

/** Postój i przejazd, w wysokościach ekranu. Razem jeden ekran na scenę. */
const DWELL = 0.4;
const MOVE = 1 - DWELL;

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const smooth = (value: number) => value * value * (3 - 2 * value);

type SceneItem = WorkItem & { colors: SceneColors };

export function Scenes({
  items,
  heading,
  all,
  open,
}: {
  items: SceneItem[];
  heading: string;
  all: { label: string; href: string };
  open: string;
}) {
  const track = useRef<HTMLElement>(null);
  const [live, setLive] = useState(false);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const node = track.current;
    if (!node) return;
    const wide = matchMedia("(min-width: 64rem) and (prefers-reduced-motion: no-preference)");
    const scenes = [...node.querySelectorAll<HTMLElement>(".scene")];
    let frame = 0;

    const render = () => {
      frame = 0;
      if (!wide.matches) return;
      const u = clamp(-node.getBoundingClientRect().top / (node.offsetHeight - innerHeight)) * (items.length - 1);
      /* Scena `k` wjeżdża w drugiej części odcinka k-1 → k. */
      const enter = (k: number) => (k === 0 ? 1 : smooth(clamp((u - (k - 1) - DWELL / 2) / MOVE)));
      scenes.forEach((scene, k) => {
        const inside = enter(k);
        const leaving = k < scenes.length - 1 ? enter(k + 1) : 0;
        scene.style.setProperty("--in", inside.toFixed(4));
        scene.style.setProperty("--out", leaving.toFixed(4));
        const shown = inside > 0 && leaving < 1;
        scene.style.visibility = shown ? "visible" : "hidden";
        scene.inert = !(inside > 0.5 && leaving <= 0.5);
      });
      setCurrent(Math.min(items.length - 1, Math.floor(u + 0.5)));
    };
    const request = () => {
      frame ||= requestAnimationFrame(render);
    };
    const mode = () => {
      setLive(wide.matches);
      if (wide.matches) return request();
      scenes.forEach((scene) => {
        /* Tylko to, co ustawia render. Kolory klienta też siedzą w `style`. */
        ["--in", "--out", "visibility"].forEach((name) => scene.style.removeProperty(name));
        scene.inert = false;
      });
    };

    mode();
    wide.addEventListener("change", mode);
    addEventListener("scroll", request, { passive: true });
    addEventListener("resize", request);
    return () => {
      cancelAnimationFrame(frame);
      wide.removeEventListener("change", mode);
      removeEventListener("scroll", request);
      removeEventListener("resize", request);
    };
  }, [items.length]);

  function goTo(index: number) {
    const node = track.current;
    if (!node) return;
    const top = node.getBoundingClientRect().top + scrollY;
    const span = node.offsetHeight - innerHeight;
    scrollTo({ top: top + (span * index) / (items.length - 1), behavior: "instant" });
  }

  return (
    <section
      ref={track}
      className="scenes"
      data-live={live}
      style={{ "--count": items.length } as CSSProperties}
    >
      <h2 className="sr-only">{heading}</h2>
      <div className="scenes__stage">
        {items.map((item, index) => (
          <article
            key={item.slug}
            className="scene"
            style={{ "--scene-bg": item.colors.bg, "--scene-fg": item.colors.fg } as CSSProperties}
          >
            <Link href={item.href} className="scene__link">
              <h3 className="scene__name" style={{ "--chars": Math.max(9, item.name.length) } as CSSProperties}>
                {item.name}
              </h3>
              {item.cover && (
                <span className="scene__frame">
                  <Image
                    src={item.cover.src}
                    alt={item.cover.alt}
                    width={item.cover.width}
                    height={item.cover.height}
                    sizes="(min-width: 64rem) 58vw, 92vw"
                    loading={index === 0 ? "eager" : "lazy"}
                  />
                </span>
              )}
              <span className="scene__foot">
                <span className="scene__industry">{tidy(item.industry)}</span>
                <span className="scene__open">{open}</span>
              </span>
            </Link>
          </article>
        ))}

        {live && (
          <ol className="scenes__index">
            {items.map((item, index) => (
              <li key={item.slug}>
                <button
                  type="button"
                  aria-current={index === current ? "step" : undefined}
                  onClick={() => goTo(index)}
                >
                  {item.name}
                </button>
              </li>
            ))}
            <li>
              <Link href={all.href}>{all.label}</Link>
            </li>
          </ol>
        )}
      </div>
      <Link href={all.href} className="scenes__all btn">
        {all.label}
      </Link>
    </section>
  );
}
