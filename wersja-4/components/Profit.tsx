/**
 * Pakiet „Profit Site" na stronie głównej (z /oferta usunięty 2026-12-26).
 * Dwa tygodnie widać jako kalendarz: od przekazania treści do działającej strony.
 */

import Link from "next/link";
import type { CSSProperties } from "react";

import "./profit.css";

import { OFFER_PAGE } from "@/content/pages/offer";
import { publicPath, type Locale } from "@/lib/routes";
import { tidy } from "@/lib/typography";

const DAYS = Array.from({ length: 14 }, (_, i) => i + 1);

export function Profit({ locale, more }: { locale: Locale; more: string }) {
  const { profit } = OFFER_PAGE[locale];

  return (
    <section id="profit-site" className="wrap scroll-mt-24 py-12 lg:py-24">
      <div className="profit glass glass--milk [&_:focus-visible]:outline-obsydian">
        <div className="profit__head">
          <h2>{profit.name}</h2>
          <p>{tidy(profit.tagline)}</p>
        </div>

        <div className="profit__days">
          <p>
            <strong>{profit.first.day}</strong> {tidy(profit.first.text)}
          </p>
          <ol aria-hidden="true">
            {DAYS.map((day) => (
              <li key={day} style={{ "--day": day } as CSSProperties}>
                {day}
              </li>
            ))}
          </ol>
          <p>
            <strong>{profit.last.day}</strong> {tidy(profit.last.text)}
          </p>
        </div>

        <ul className="profit__facts">
          {profit.facts.map((fact) => (
            <li key={fact.value}>
              <h3 className="text-2xl">{fact.value}</h3>
              <p>{tidy(fact.note)}</p>
            </li>
          ))}
        </ul>

        <div className="profit__cta">
          <Link href={publicPath(locale, ["kontakt"])} className="btn btn--ink fill">
            {profit.cta}
          </Link>
          <Link href={publicPath(locale, ["oferta"])} className="btn btn--ink-line fill">
            {more}
          </Link>
        </div>
      </div>
    </section>
  );
}
