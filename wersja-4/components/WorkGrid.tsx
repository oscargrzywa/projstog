"use client";

/**
 * Lista realizacji z filtrem. Wszystkie kafle są w HTML-u z serwera, filtr
 * tylko chowa niepasujące.
 *
 * Kafle przesuwają się na nowe miejsca przez View Transitions: animuje je
 * przeglądarka na kompozytorze, bez liczenia układu w JS. Nazwy przejść są
 * nadawane wyłącznie na czas filtrowania (`data-sorting`), żeby nie mieszały
 * się ze zmianą podstrony. Bez wsparcia albo przy ograniczonym ruchu lista
 * po prostu się zmienia.
 */

import { useRef, useState, type CSSProperties } from "react";
import { flushSync } from "react-dom";

import { WorkTile, type WorkItem } from "@/components/WorkTile";
import type { CaseStudyKind } from "@/lib/cms/types";

import "./work-grid.css";

type Filter = "all" | CaseStudyKind;

const ORDER: Filter[] = ["all", "firmowa", "katalog", "rezerwacje"];

export function WorkGrid({
  items,
  label,
  filters,
}: {
  items: (WorkItem & { kind: CaseStudyKind })[];
  /** Etykieta dostępności grupy przycisków. */
  label: string;
  filters: Record<Filter, string>;
}) {
  const [active, setActive] = useState<Filter>("all");
  const list = useRef<HTMLUListElement>(null);
  const running = useRef<ViewTransition | null>(null);

  function choose(next: Filter) {
    if (next === active) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!list.current || !document.startViewTransition || still) {
      setActive(next);
      return;
    }

    const node = list.current;
    node.dataset.sorting = "";
    const transition = document.startViewTransition(() => {
      flushSync(() => setActive(next));
    });
    running.current = transition;
    transition.finished.finally(() => {
      /* Szybkie kliknięcia: sprząta dopiero ostatnie przejście. */
      if (running.current === transition) delete node.dataset.sorting;
    });
  }

  return (
    <>
      <div role="group" aria-label={label} className="work-filters">
        {ORDER.map((filter) => (
          <button
            key={filter}
            type="button"
            className="fill glass-chip"
            aria-pressed={active === filter}
            onClick={() => choose(filter)}
          >
            {filters[filter]}
          </button>
        ))}
      </div>

      <ul ref={list} data-filter={active} className="work-grid mt-10">
        {items.map((item, index) => (
          <li
            key={item.slug}
            hidden={active !== "all" && item.kind !== active}
            style={{ "--tile": `work-${item.slug}` } as CSSProperties}
          >
            <WorkTile item={item} sizes="(min-width: 40rem) 50vw, 92vw" priority={index === 0} heading="h2" />
          </li>
        ))}
      </ul>
    </>
  );
}
