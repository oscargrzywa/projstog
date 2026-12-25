/** Sekcja podstrony: nagłówek, opcjonalny link, treść. */

import Link from "next/link";
import type { ReactNode } from "react";

export function SectionHead({ heading, link }: { heading: string; link?: { label: string; href: string } }) {
  return (
    <div className="wrap mb-8 flex flex-wrap items-baseline justify-between gap-x-10 gap-y-3 lg:mb-12">
      <h2 className="text-6xl">{heading}</h2>
      {link && (
        <Link href={link.href} className="link hit text-lg font-bold">
          {link.label}
        </Link>
      )}
    </div>
  );
}

export function Section({
  heading,
  link,
  children,
}: {
  heading: string;
  link?: { label: string; href: string };
  children: ReactNode;
}) {
  return (
    <section className="py-16 lg:py-24">
      <SectionHead heading={heading} link={link} />
      <div className="wrap">{children}</div>
    </section>
  );
}
