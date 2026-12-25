/**
 * Koniec każdej strony: numer telefonu na całą szerokość ekranu.
 * Cały numer jest linkiem, obok druga droga — zapytanie.
 */

import Link from "next/link";

import { getDictionary } from "@/content/dictionary";
import { SITE } from "@/content/site";
import { publicPath, type Locale } from "@/lib/routes";
import { tidy } from "@/lib/typography";

export function CtaBand({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).cta;

  return (
    <section className="mt-16 bg-voltage py-14 text-obsydian lg:mt-24 lg:py-20 [&_:focus-visible]:outline-obsydian">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-x-16 gap-y-6">
          <h2 className="max-w-[18ch] text-5xl">{tidy(t.heading)}</h2>
          <div className="max-w-[42ch]">
            <p className="text-lg">{tidy(t.lead)}</p>
            <Link href={publicPath(locale, ["kontakt"])} className="btn btn--ink fill mt-5" style={{ "--fill": "var(--color-bone)" } as React.CSSProperties}>
              {t.button}
            </Link>
          </div>
        </div>
        <a href={`tel:${SITE.phoneRaw}`} className="cta-phone tabular">
          {SITE.phone}
        </a>
      </div>
    </section>
  );
}
