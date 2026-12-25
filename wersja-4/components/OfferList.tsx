/** Obszary oferty: wielki tytuł i usługi obok. */

import Link from "next/link";

import type { ServiceCategory } from "@/lib/cms/types";
import { publicPath, type Locale } from "@/lib/routes";
import { tidy } from "@/lib/typography";

export function OfferList({ locale, categories }: { locale: Locale; categories: ServiceCategory[] }) {
  return (
    <ul className="grid gap-20 lg:gap-32">
      {categories.map((category) => {
        const href = publicPath(locale, ["oferta", category.slug]);
        return (
          <li key={category.slug} className="grid gap-x-16 gap-y-6 lg:grid-cols-[3fr_2fr]">
            <div>
              <h3 className="max-w-[14ch] text-6xl">
                <Link href={href} className="line">
                  {tidy(category.title)}
                </Link>
              </h3>
              <p className="mt-5 max-w-[42ch] text-lg text-bone-70">{tidy(category.short)}</p>
            </div>
            <ul>
              {category.services.map((service) => (
                <li key={service.slug}>
                  <Link href={`${href}#${service.slug}`} className="group flex min-h-12 items-center text-2xl">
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
