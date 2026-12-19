/**
 * Pas realizacji na stronie głównej, od krawędzi do krawędzi ekranu.
 *
 * Komputer: pas jedzie w bok razem z przewijaniem strony (scroll-driven
 * animation, sam transform na kompozytorze — zero JS, niczego nie
 * przechwytuje). Telefon i przeglądarki bez wsparcia: zwykły pas do
 * przesuwania palcem. Style: work-strip.css.
 */

import Link from "next/link";

import { WorkTile, type WorkItem } from "@/components/WorkTile";

import "./work-strip.css";

export function WorkStrip({
  heading,
  link,
  items,
}: {
  heading: string;
  link: { label: string; href: string };
  items: WorkItem[];
}) {
  return (
    <section className="work-strip">
      <div className="mx-auto mb-8 flex max-w-6xl flex-wrap items-baseline justify-between gap-x-10 gap-y-3 px-5">
        <h2 className="text-6xl">{heading}</h2>
        <Link href={link.href} className="link hit">
          {link.label}
        </Link>
      </div>
      <div className="work-strip__window">
        <ul className="work-strip__track">
          {items.map((item) => (
            <li key={item.slug}>
              <WorkTile item={item} sizes="(min-width: 1440px) 27rem, (min-width: 640px) 28vw, 18rem" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
