/**
 * Nagłówek podstrony: okruszki, tytuł, jedno zdanie, opcjonalne przyciski.
 * Sekcja wchodzi pod przezroczysty pasek nawigacji (`data-nav-overlay`),
 * więc sama dokłada jego wysokość.
 */

import Link from "next/link";
import type { ReactNode } from "react";

import { MarkSlot } from "@/components/MarkSlot";

export type Crumb = { label: string; href?: string };

export function PageHero({
  crumbs,
  crumbsLabel,
  title,
  lead,
  actions,
  tint,
  light,
}: {
  crumbs: Crumb[];
  /** Etykieta dostępności nawigacji okruszków. */
  crumbsLabel: string;
  title: ReactNode;
  lead?: ReactNode;
  actions?: ReactNode;
  /** Kolor światła. Realizacja świeci swoim, zamiast pokazywać znak. */
  tint?: string;
  /** Barwa całej podstrony na telefonie. */
  light?: string;
}) {
  return (
    <section
      data-nav-overlay
      data-tint={tint}
      data-light={light}
      data-light-page={light && ""}
      className="wrap grid items-center gap-x-12 pt-32 pb-10 lg:grid-cols-[3fr_2fr] lg:pt-44 lg:pb-16"
    >
      <div className={tint ? "lg:col-span-2" : undefined}>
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

      <h1 className="mt-8 max-w-[14ch] text-7xl">{title}</h1>
      {lead && (
        <div className="mt-6 max-w-[52ch] text-lg leading-relaxed text-bone-70">{lead}</div>
      )}
      {actions && <div className="mt-8 flex flex-wrap gap-3">{actions}</div>}
      </div>
      {!tint && <MarkSlot className="aspect-[1.7]" />}
    </section>
  );
}
