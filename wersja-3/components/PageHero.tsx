/** Nagłówek podstrony: płaszczyzna koloru, okruszki, wielki tytuł, jedno zdanie. */

import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";

export type Crumb = { label: string; href?: string };

export function PageHero({
  crumbs,
  crumbsLabel,
  title,
  lead,
  actions,
  tone = "bg-sky",
  style,
}: {
  crumbs: Crumb[];
  /** Etykieta dostępności nawigacji okruszków. */
  crumbsLabel: string;
  title: ReactNode;
  lead?: ReactNode;
  actions?: ReactNode;
  /** Klasa tła. Realizacje podają zamiast niej własne barwy w `style`. */
  tone?: string;
  style?: CSSProperties;
}) {
  return (
    <section className={`${style ? "" : tone} pt-32 pb-12 lg:pt-44 lg:pb-16`} style={style}>
      <div className="wrap">
        <nav aria-label={crumbsLabel}>
          <ol className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-medium">
            {crumbs.map((crumb, index) => {
              const last = index === crumbs.length - 1;
              return (
                <li key={crumb.label} className="flex items-center gap-2.5">
                  {crumb.href && !last ? (
                    <Link href={crumb.href} className="link hit">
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
        <h1 className="mt-6 max-w-[16ch] text-7xl">{title}</h1>
        {lead && <div className="mt-7 max-w-[54ch] text-xl leading-snug">{lead}</div>}
        {actions && <div className="mt-9 flex flex-wrap gap-4">{actions}</div>}
      </div>
    </section>
  );
}
