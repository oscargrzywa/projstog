/**
 * Obszary oferty jako wielkie wiersze. Po najechaniu wiersz staje się
 * zielonym dymkiem (`.fill` z globals.css, kształt w offer-rows.css).
 */

import Link from "next/link";

import { publicPath, type Locale } from "@/lib/routes";
import type { ServiceCategory } from "@/lib/cms/types";

import "./offer-rows.css";

export function OfferRows({
  locale,
  categories,
}: {
  locale: Locale;
  categories: Pick<ServiceCategory, "slug" | "title" | "short">[];
}) {
  return (
    <ul className="offer-rows">
      {categories.map((category) => (
        <li key={category.slug}>
          <Link href={publicPath(locale, ["oferta", category.slug])} className="offer-row fill">
            <h3 className="text-5xl">{category.title}</h3>
            <p>{category.short}</p>
            <svg viewBox="0 0 16 16" aria-hidden="true" className="offer-row__arrow">
              <path d="M4 12 12 4M5.5 4H12v6.5" />
            </svg>
          </Link>
        </li>
      ))}
    </ul>
  );
}
