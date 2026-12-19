/**
 * Nagłówek podstrony: okruszki, tytuł, jedno zdanie, opcjonalne przyciski.
 * Sekcja wchodzi pod przezroczysty pasek nawigacji (`data-nav-overlay`),
 * więc sama dokłada jego wysokość.
 */

import Link from "next/link";
import type { ReactNode } from "react";

export type Crumb = { label: string; href?: string };

export function PageHero({
  crumbs,
  crumbsLabel,
  title,
  lead,
  actions,
}: {
  crumbs: Crumb[];
  /** Etykieta dostępności nawigacji okruszków. */
  crumbsLabel: string;
  title: ReactNode;
  lead?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <section data-nav-overlay className="mx-auto max-w-6xl px-5 pt-32 pb-6 lg:pt-40">
      <nav aria-label={crumbsLabel}>
        <ol className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-lichen">
          {crumbs.map((crumb, index) => {
            const last = index === crumbs.length - 1;
            return (
              <li key={crumb.label} className="flex items-center gap-2.5">
                {crumb.href && !last ? (
                  <Link href={crumb.href} className="hit transition-colors hover:text-bone">
                    {crumb.label}
                  </Link>
                ) : (
                  <span aria-current={last ? "page" : undefined}>{crumb.label}</span>
                )}
                {!last && <span aria-hidden="true">/</span>}
              </li>
            );
          })}
        </ol>
      </nav>

      <h1 className="mt-5 max-w-[18ch] text-7xl">{title}</h1>
      {lead && (
        <div className="mt-6 max-w-[52ch] text-lg leading-relaxed text-bone-70">{lead}</div>
      )}
      {actions && <div className="mt-8 flex flex-wrap gap-3">{actions}</div>}
    </section>
  );
}
