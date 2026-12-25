"use client";

/**
 * Strony klientów w dużej skali: po lewej nazwy, po prawej kadr wybranej.
 *
 * Kursor albo fokus na nazwie zmienia kadr, kliknięcie otwiera realizację.
 * Na telefonie ta sama lista to pas kadrów do przesuwania palcem.
 * Wszystkie linki i obrazy są w HTML-u z serwera.
 */

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import type { WorkItem } from "@/components/WorkTile";

import "./work-stage.css";

export function WorkStage({ items }: { items: WorkItem[] }) {
  /* `previous` leży pod spodem, dopóki nowy kadr go nie zakryje. */
  const [{ active, previous }, setShown] = useState({ active: 0, previous: -1 });

  const show = (index: number) =>
    setShown((now) => (now.active === index ? now : { active: index, previous: now.active }));

  return (
    <ul className="stage">
      {items.map((item, index) => (
        <li
          key={item.slug}
          data-state={index === active ? "active" : index === previous ? "previous" : undefined}
        >
          <Link
            href={item.href}
            className="stage__link"
            onPointerEnter={(event) => event.pointerType === "mouse" && show(index)}
            onFocus={() => show(index)}
          >
            <span className="stage__text">
              <span className="stage__name">{item.name}</span>
              <span className="stage__industry">{item.industry}</span>
            </span>
            {item.cover && (
              <span className="stage__frame">
                <Image
                  src={item.cover.src}
                  alt={item.cover.alt}
                  width={item.cover.width}
                  height={item.cover.height}
                  sizes="(min-width: 64rem) 66vw, 84vw"
                />
              </span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}
