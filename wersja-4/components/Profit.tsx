/** Pakiet „Profit Site". Na głównej skrót, na /oferta pełny zakres (`full`). */

import Link from "next/link";

import { OFFER_PAGE } from "@/content/pages/offer";
import { publicPath, type Locale } from "@/lib/routes";
import { tidy } from "@/lib/typography";

export function Profit({ locale, full = false, more }: { locale: Locale; full?: boolean; more?: string }) {
  const { profit } = OFFER_PAGE[locale];

  return (
    <section id="profit-site" className="wrap scroll-mt-24 py-12 lg:py-24">
      <div className="glass glass--milk rounded-[1.75rem] px-6 py-10 text-obsydian sm:p-12 lg:p-16 [&_:focus-visible]:outline-obsydian">
        <div className="grid items-end gap-x-12 gap-y-6 lg:grid-cols-[3fr_2fr]">
          <h2 className="text-[clamp(3.5rem,9.4vw,11rem)] leading-[0.9] sm:whitespace-nowrap tracking-[-0.045em]">{profit.name}</h2>
          <p className="max-w-[20ch] text-3xl leading-tight font-medium lg:pb-3">{tidy(profit.tagline)}</p>
        </div>
        <ul className="mt-14 grid gap-8 md:grid-cols-3 lg:mt-24">
          {profit.pillars.map((pillar) => (
            <li key={pillar.value}>
              <h3 className="text-3xl">{pillar.value}</h3>
              <p className="mt-2 max-w-[34ch]">{tidy(pillar.note)}</p>
            </li>
          ))}
        </ul>
        {full && (
          <div className="mt-16 grid gap-x-12 gap-y-6 lg:mt-24 lg:grid-cols-3">
            <h3 className="text-4xl">{profit.includesHeading}</h3>
            <ul className="grid gap-x-12 gap-y-3 text-lg md:grid-cols-2 lg:col-span-2">
              {profit.includes.map((item) => (
                <li key={item} className="flex gap-3">
                  <svg viewBox="0 0 16 16" aria-hidden="true" className="mt-1.5 size-4 shrink-0 fill-none stroke-signal stroke-[2.5]">
                    <path d="M2.5 8.5l3.5 3.5L13.5 4" />
                  </svg>
                  {tidy(item)}
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="mt-12 flex flex-wrap gap-3 lg:mt-16">
          <Link href={publicPath(locale, ["kontakt"])} className="btn btn--ink fill">
            {profit.cta}
          </Link>
          {more && (
            <Link href={publicPath(locale, ["oferta"])} className="btn btn--ink-line fill">
              {more}
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
