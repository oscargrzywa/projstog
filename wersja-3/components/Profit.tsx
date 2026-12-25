/**
 * Pakiet „Profit Site" na płaszczyźnie maku. Na głównej skrót,
 * na /oferta pełny zakres (`full`).
 */

import Link from "next/link";

import { OFFER_PAGE } from "@/content/pages/offer";
import { publicPath, type Locale } from "@/lib/routes";
import { tidy } from "@/lib/typography";

export function Profit({ locale, full = false, more }: { locale: Locale; full?: boolean; more?: string }) {
  const { profit } = OFFER_PAGE[locale];

  return (
    <section id="profit-site" className="scroll-mt-20 bg-poppy py-16 lg:py-28">
      <div className="wrap">
        <div className="grid items-end gap-x-12 gap-y-6 lg:grid-cols-2">
          <h2 className="text-[clamp(5rem,20vw,20rem)] leading-[0.78]">{profit.name}</h2>
          <p className="tall max-w-[16ch] text-5xl leading-[0.92] lg:justify-self-end">{tidy(profit.tagline)}</p>
        </div>

        <ul className="mt-12 grid gap-8 md:grid-cols-3 lg:mt-20">
          {profit.pillars.map((pillar) => (
            <li key={pillar.value}>
              <h3 className="text-4xl">{pillar.value}</h3>
              <p className="mt-3 max-w-[32ch] text-lg">{tidy(pillar.note)}</p>
            </li>
          ))}
        </ul>

        {full && (
          <div className="mt-14 lg:mt-24">
            <h3 className="text-5xl">{profit.includesHeading}</h3>
            <ul className="mt-6 grid gap-x-12 gap-y-3 text-xl leading-snug font-semibold md:grid-cols-2">
              {profit.includes.map((item) => (
                <li key={item} className="flex gap-3">
                  <svg viewBox="0 0 16 16" aria-hidden="true" className="mt-1.5 size-5 shrink-0 fill-none stroke-ink stroke-[2.5]">
                    <path d="M2.5 8.5l3.5 3.5L13.5 4" />
                  </svg>
                  {tidy(item)}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-12 flex flex-wrap gap-4 lg:mt-16">
          <Link href={publicPath(locale, ["kontakt"])} className="btn">
            {profit.cta}
          </Link>
          {more && (
            <Link href={publicPath(locale, ["oferta"])} className="btn btn--line">
              {more}
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
