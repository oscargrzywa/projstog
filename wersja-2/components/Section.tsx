/**
 * Sekcja strony — jedyny układ, z którego składają się wszystkie podstrony:
 * nagłówek po lewej, opcjonalny link po prawej, treść pod spodem.
 */

import Link from "next/link";
import type { ReactNode } from "react";

export function Section({
  id,
  heading,
  link,
  children,
}: {
  id?: string;
  heading: string;
  link?: { label: string; href: string };
  children: ReactNode;
}) {
  return (
    <section id={id} className="wrap scroll-mt-24 py-16 lg:py-24">
      <div className="mb-10 flex flex-wrap items-baseline justify-between gap-x-10 gap-y-3 lg:mb-16">
        <h2 className="text-6xl">{heading}</h2>
        {link && (
          <Link href={link.href} className="link hit">
            {link.label}
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}
