/**
 * Realizacja na liście: nieruchomy kadr strony klienta, nazwa i branża.
 * Bez ramki przeglądarki, bez przewijania w środku, bez tagów technologii
 * (decyzja właściciela 2026-12-19). Cały kafel jest linkiem.
 */

import Image from "next/image";
import Link from "next/link";

import type { ImageRef } from "@/lib/cms/types";

export type WorkItem = {
  slug: string;
  href: string;
  name: string;
  industry: string;
  cover?: ImageRef;
};

export function WorkTile({ item }: { item: WorkItem }) {
  return (
    <Link href={item.href} className="group block">
      {item.cover && (
        <Image
          src={item.cover.src}
          alt={item.cover.alt}
          width={item.cover.width}
          height={item.cover.height}
          sizes="(min-width: 1152px) 34rem, (min-width: 640px) 50vw, calc(100vw - 2.5rem)"
          className="aspect-[16/10] w-full rounded-xl bg-basalt object-cover"
        />
      )}
      <h3 className="mt-4 text-2xl decoration-voltage decoration-2 underline-offset-[0.2em] group-hover:underline">
        {item.name}
      </h3>
      <p className="mt-1 text-lichen first-letter:uppercase">{item.industry}</p>
    </Link>
  );
}
