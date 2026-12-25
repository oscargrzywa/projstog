/**
 * Pakiet „Profit Site" — produkt wiodący, płaszczyzna kości.
 * Na głównej skrót z linkiem, na /oferta pełny zakres (`full`).
 */

import Link from "next/link";

import { OFFER_PAGE } from "@/content/pages/offer";
import { publicPath, type Locale } from "@/lib/routes";
import { tidy } from "@/lib/typography";

export function ProfitSite({
  locale,
  full = false,
  moreLabel,
}: {
  locale: Locale;
  full?: boolean;
  /** Tekst linku do pełnego zakresu, tylko w skrócie. */
  moreLabel?: string;
}) {
  const { profit } = OFFER_PAGE[locale];
  const Title = full ? "h2" : "h3";
  const Pillar = full ? "h3" : "h4";

  return (
    <div id="profit-site" className="scroll-mt-24 rounded-[2rem] bg-bone p-6 text-obsydian sm:p-10 lg:p-14">
      <div className="grid items-end gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <Title className="text-7xl">{profit.name}</Title>
        <p className="max-w-[24ch] text-3xl leading-tight font-medium text-balance lg:pb-2">{tidy(profit.tagline)}</p>
      </div>

      <ul className="mt-12 grid gap-8 sm:grid-cols-3 lg:mt-20">
        {profit.pillars.map((pillar) => (
          <li key={pillar.value}>
            <Pillar className="font-display text-2xl leading-tight font-semibold">{pillar.value}</Pillar>
            <p className="mt-2 max-w-[32ch]">{tidy(pillar.note)}</p>
          </li>
        ))}
      </ul>

      {full && (
        <div className="mt-14 grid gap-x-12 gap-y-6 lg:mt-20 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
          <h3 className="text-4xl">{profit.includesHeading}</h3>
          <ul className="grid gap-3 text-lg">
            {profit.includes.map((item) => (
              <li key={item} className="flex gap-3">
                <svg
                  viewBox="0 0 16 16"
                  aria-hidden="true"
                  className="mt-2 size-4 shrink-0 fill-none stroke-obsydian stroke-[2.5]"
                >
                  <path d="M2.5 8.5l3.5 3.5L13.5 4" />
                </svg>
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-12 flex flex-wrap gap-3">
        <Link href={publicPath(locale, ["kontakt"])} className="btn btn--ink fill">
          {profit.cta}
        </Link>
        {!full && moreLabel && (
          <Link href={`${publicPath(locale, ["oferta"])}#profit-site`} className="btn btn--ink-line fill">
            {moreLabel}
          </Link>
        )}
      </div>
    </div>
  );
}
