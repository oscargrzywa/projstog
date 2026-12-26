/** Obszary oferty: co obejmuje i na przykładzie, jak działa. */

import Link from "next/link";

import { ServiceDemo } from "@/components/ServiceDemo";
import { AREA_DEMO, HOME_DEMO } from "@/content/demos";
import { AREA_LIGHT } from "@/content/scene-colors";
import type { ServiceCategory } from "@/lib/cms/types";
import { publicPath, type Locale } from "@/lib/routes";
import { tidy } from "@/lib/typography";

export function OfferList({
  locale,
  categories,
  brief = false,
}: {
  locale: Locale;
  categories: ServiceCategory[];
  /** Strona główna: bez listy pojedynczych usług. */
  brief?: boolean;
}) {
  return (
    <ul className="grid gap-20 lg:gap-36">
      {categories.map((category) => {
        const href = publicPath(locale, ["oferta", category.slug]);
        return (
          <li key={category.slug} data-light={AREA_LIGHT[category.slug]} className="grid items-center gap-x-16 gap-y-10 lg:grid-cols-2 xl:gap-x-24">
            <div>
              <h3 className="max-w-[14ch] text-6xl">
                <Link href={href} className="line">
                  {tidy(category.title)}
                </Link>
              </h3>
              <p className="mt-5 max-w-[42ch] text-lg text-bone-70">{tidy(category.short)}</p>
              {!brief && (
              <ul className="mt-8">
                {category.services.map((service) => (
                  <li key={service.slug}>
                    <Link
                      href={`${href}#${service.slug}`}
                      className="group flex min-h-14 items-center justify-between gap-4 border-t border-bone-12 text-xl"
                    >
                      <span className="line">{service.title}</span>
                      <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4 shrink-0 fill-none stroke-lichen stroke-2">
                        <path d="M6 3l5 5-5 5" />
                      </svg>
                    </Link>
                  </li>
                ))}
              </ul>
              )}
            </div>
            <ServiceDemo locale={locale} service={(brief ? HOME_DEMO : AREA_DEMO)[category.slug]} />
          </li>
        );
      })}
    </ul>
  );
}
