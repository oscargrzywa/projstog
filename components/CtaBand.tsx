/**
 * Zaproszenie do rozmowy na dole każdej strony: wielki dymek, którego
 * ogonek wskazuje logo w stopce. Wszędzie ten sam tekst i dwie drogi:
 * zapytanie albo telefon. Rośnie z ogonka, gdy wjeżdża na ekran
 * (`.bubble--rise` w globals.css).
 */

import Link from "next/link";

import { getDictionary } from "@/content/dictionary";
import { SITE } from "@/content/site";
import { publicPath, type Locale } from "@/lib/routes";

export function CtaBand({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).cta;

  return (
    <section className="mx-auto max-w-6xl px-5 pt-8 pb-20 lg:pb-28">
      <div className="bubble bubble--rise px-6 py-12 sm:px-10 lg:px-16 lg:py-20">
        <h2 className="max-w-[16ch] text-5xl sm:text-7xl">{t.heading}</h2>
        <div className="mt-8 flex flex-wrap items-end justify-between gap-x-12 gap-y-8 lg:mt-12">
          <p className="max-w-[40ch] text-lg">{t.lead}</p>
          <div className="flex flex-wrap gap-3">
            <Link href={publicPath(locale, ["kontakt"])} className="btn btn--ink fill">
              {t.button}
            </Link>
            <a href={`tel:${SITE.phoneRaw}`} className="btn btn--ink-line fill tabular">
              {SITE.phone}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
