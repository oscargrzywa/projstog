/**
 * Realizacja na liście: nieruchomy kadr strony klienta, nazwa i branża.
 * Bez ramki przeglądarki, bez przewijania w środku, bez tagów technologii
 * (decyzja właściciela 2026-12-19). Cały kafel jest linkiem.
 *
 * Po kliknięciu kadr rośnie do obrazu na podstronie realizacji — para
 * `CaseImage` o tej samej nazwie (React ViewTransition).
 */

import Image from "next/image";
import Link from "next/link";
import { ViewTransition, type ReactNode } from "react";

import { sceneColors } from "@/content/scene-colors";
import type { ImageRef } from "@/lib/cms/types";

import "./work-tile.css";

export type WorkItem = {
  slug: string;
  href: string;
  name: string;
  industry: string;
  cover?: ImageRef;
};

/** Wspólna tożsamość kadru na liście i na podstronie realizacji. */
export function CaseImage({ slug, children }: { slug: string; children: ReactNode }) {
  return (
    <ViewTransition name={`kadr-${slug}`} share="case-image" default="none">
      {children}
    </ViewTransition>
  );
}

export function WorkTile({
  item,
  sizes = "(min-width: 40rem) 50vw, 92vw",
  priority = false,
}: {
  item: WorkItem;
  sizes?: string;
  /** Duży kafel na górze listy — kandydat LCP. */
  priority?: boolean;
}) {
  const colors = sceneColors(item.slug);
  return (
    <Link
      href={item.href}
      className="work-tile group"
      style={{ backgroundColor: colors.bg, color: colors.fg }}
    >
      <h3 className="text-5xl">
        <span className="line">{item.name}</span>
      </h3>
      <p className="mt-2 font-semibold first-letter:uppercase">{item.industry}</p>
      {item.cover && (
        <CaseImage slug={item.slug}>
          <span className="work-tile__frame">
            <Image
              src={item.cover.src}
              alt={item.cover.alt}
              width={item.cover.width}
              height={item.cover.height}
              sizes={priority ? "94vw" : sizes}
              preload={priority}
            />
          </span>
        </CaseImage>
      )}
    </Link>
  );
}
