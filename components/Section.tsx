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
    <section id={id} className="mx-auto max-w-6xl scroll-mt-24 px-5 py-14 lg:py-20">
      <div className="mb-8 flex flex-wrap items-baseline justify-between gap-x-10 gap-y-3 lg:mb-10">
        <h2 className="text-5xl">{heading}</h2>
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
