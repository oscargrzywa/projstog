/**
 * Obszary oferty: nazwa po lewej, konkretne usługi po prawej, każda jako link
 * do swojego opisu. Klient szuka „sklepu", a nie „obszaru usług".
 */

import Link from "next/link";

import type { ServiceCategory } from "@/lib/cms/types";
import { publicPath, type Locale } from "@/lib/routes";
import { tidy } from "@/lib/typography";

export function OfferList({
  locale,
  categories,
}: {
  locale: Locale;
  categories: ServiceCategory[];
}) {
  return (
    <ul className="grid gap-y-14 lg:gap-y-20">
      {categories.map((category) => {
        const href = publicPath(locale, ["oferta", category.slug]);
        return (
          <li key={category.slug} className="grid gap-x-12 gap-y-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
            <div>
              <h3 className="max-w-[16ch] text-5xl">
                <Link href={href} className="line">
                  {tidy(category.title)}
                </Link>
              </h3>
              <p className="mt-4 max-w-[38ch] text-bone-70">{tidy(category.short)}</p>
            </div>
            <ul className="content-start sm:columns-2 sm:gap-x-10">
              {category.services.map((service) => (
                <li key={service.slug} className="break-inside-avoid">
                  <Link
                    href={`${href}#${service.slug}`}
                    className="group inline-flex min-h-12 items-center py-1.5 text-xl font-medium"
                  >
                    <span className="line">{service.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </li>
        );
      })}
    </ul>
  );
}
