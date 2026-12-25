/** Obszary oferty jako kolorowe pasy. Kolory te same co klocków. */

import Link from "next/link";

import type { ServiceCategory } from "@/lib/cms/types";
import { publicPath, type Locale } from "@/lib/routes";
import { tidy } from "@/lib/typography";

const TONE: Record<string, string> = {
  "strony-i-sklepy": "bg-sun",
  "sztuczna-inteligencja": "bg-poppy",
  "marketing-i-widocznosc": "bg-pink",
  "opieka-i-wsparcie": "bg-voltage",
};

export const toneOf = (slug: string) => TONE[slug] ?? "bg-sky";

export function Stripes({ locale, categories }: { locale: Locale; categories: ServiceCategory[] }) {
  return (
    <ul>
      {categories.map((category) => {
        const href = publicPath(locale, ["oferta", category.slug]);
        return (
          <li key={category.slug} className={`${toneOf(category.slug)} py-10 lg:py-14`}>
            <div className="wrap grid items-end gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
              <div>
                <h3 className="text-6xl">
                  <Link href={href} className="line">
                    {tidy(category.title)}
                  </Link>
                </h3>
                <p className="mt-4 max-w-[44ch] text-lg">{tidy(category.short)}</p>
              </div>
              <ul>
                {category.services.map((service) => (
                  <li key={service.slug}>
                    <Link href={`${href}#${service.slug}`} className="group flex min-h-11 items-center text-xl font-bold">
                      <span className="line">{service.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
