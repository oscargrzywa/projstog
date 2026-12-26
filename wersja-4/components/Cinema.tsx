"use client";

/**
 * Realizacje. Ze sceną 3D: ekrany stoją w przestrzeni, a przewijanie w dół
 * przesuwa je w bok (stage/scene.ts). Bez sceny, czyli na telefonie: te same
 * ekrany przesuwa się palcem, a tło tak samo świeci kolorem klienta.
 */

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";

import { CaseImage, type WorkItem } from "@/components/WorkTile";
import { pageLight } from "@/content/scene-colors";
import { haltScroll } from "@/components/SmoothScroll";
import { reel, unreel } from "@/lib/reel";
import { tidy } from "@/lib/typography";

import "./cinema.css";

/** Tyle ekran leci w stronę zdjęcia, zanim zmieni się podstrona (stage/scene.ts). */
const APPROACH_MS = 520;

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
  const glide = useRef(0);
  const router = useRouter();

  useEffect(() => {
    const node = section.current;
    if (!node) return;
    const track = node.querySelector<HTMLElement>(".cinema__track")!;
    const scenes = [...node.querySelectorAll<HTMLElement>(".shot")];
    let frame = 0;
    const render = () => {
      frame = 0;
      if (document.documentElement.dataset.stage !== "live") {
        scenes.forEach((scene) => {
          scene.style.removeProperty("--seen");
          scene.inert = false;
        });
        const step = scenes[1].offsetLeft - scenes[0].offsetLeft;
        const index = Math.min(scenes.length - 1, Math.round(track.scrollLeft / step));
        node.dataset.light = scenes[index].dataset.light;
        setCurrent(index);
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
    track.addEventListener("scroll", request, { passive: true });
    addEventListener("resize", request);
    addEventListener("stage:change", request);
    /* Własny ruch użytkownika zawsze przerywa przejazd. */
    const stop = () => cancelAnimationFrame(glide.current);
    addEventListener("wheel", stop, { passive: true });
    addEventListener("pointerdown", stop, { passive: true });
    addEventListener("keydown", stop);
    return () => {
      stop();
      removeEventListener("wheel", stop);
      removeEventListener("pointerdown", stop);
      removeEventListener("keydown", stop);
      cancelAnimationFrame(frame);
      removeEventListener("scroll", request);
      track.removeEventListener("scroll", request);
      removeEventListener("resize", request);
      removeEventListener("stage:change", request);
    };
  }, []);

  function goTo(index: number) {
    const node = section.current;
    if (!node) return;
    if (document.documentElement.dataset.stage !== "live") {
      const track = node.querySelector<HTMLElement>(".cinema__track")!;
      const [first, second] = track.children as unknown as HTMLElement[];
      const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      track.scrollTo({ left: index * (second.offsetLeft - first.offsetLeft), behavior: calm ? "instant" : "smooth" });
      return;
    }
    haltScroll();
    cancelAnimationFrame(glide.current);
    const from = reel(node, items.length).position;
    const far = Math.abs(index - from);
    const time = Math.min(1500, 700 + far * 160);
    let start = 0;
    const step = (now: number) => {
      start ||= now;
      const p = Math.min(1, (now - start) / time);
      const eased = p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2;
      const top = node.getBoundingClientRect().top + scrollY;
      const part = unreel(p === 1 ? index : from + (index - from) * eased, items.length);
      scrollTo({ top: top + (node.offsetHeight - innerHeight) * part, behavior: "instant" });
      if (p < 1) glide.current = requestAnimationFrame(step);
    };
    glide.current = requestAnimationFrame(step);
  }

  /* Ze sceną 3D ekran najpierw rusza z miejsca, a podstrona zmienia się w locie.
     Bez sceny (telefon) zdjęcie przenosi `CaseImage`. */
  function openCase(event: MouseEvent, index: number) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const root = document.documentElement;
    if (root.dataset.opening) return event.preventDefault();
    const { slug, href } = items[index];
    dispatchEvent(new CustomEvent("stage:open", { detail: { index, slug } }));
    if (root.dataset.opening !== slug) return;
    event.preventDefault();
    setTimeout(() => router.push(href), APPROACH_MS);
  }

  return (
    <section ref={section} data-cinema className="cinema" style={{ "--count": items.length } as CSSProperties}>
      <h2 className="cinema__heading">{heading}</h2>
      <div className="cinema__stage">
        <div className="cinema__track">
          {items.map((item, index) => (
            <article
              key={item.slug}
              className="shot"
              data-screen={item.cover?.src}
              data-tint={item.light}
              data-light={pageLight(item.tone)}
              style={
                {
                  "--tone": item.tone,
                  "--word": Math.max(...item.name.split(" ").map((word) => word.length)),
                } as CSSProperties
              }
            >
              <Link href={item.href} className="shot__link" onClick={(event) => openCase(event, index)}>
                {item.cover && (
                  <CaseImage slug={item.slug}>
                    <Image
                      src={item.cover.src}
                      alt={item.cover.alt}
                      width={item.cover.width}
                      height={item.cover.height}
                      sizes="(min-width: 57rem) 52rem, 92vw"
                      className="shot__image"
                    />
                  </CaseImage>
                )}
                <span className="shot__text">
                  <h3 className="shot__name">{item.name}</h3>
                  <span className="shot__industry">{tidy(item.industry)}</span>
                  <span className="shot__open">{open}</span>
                </span>
              </Link>
            </article>
          ))}
        </div>
        <ol className="cinema__index">
          {items.map((item, index) => (
            <li key={item.slug}>
              <button type="button" aria-current={index === current ? "step" : undefined} onClick={() => goTo(index)}>
                <span>{item.name}</span>
              </button>
            </li>
          ))}
          <li className="cinema__more">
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
