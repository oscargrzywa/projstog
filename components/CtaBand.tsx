/**
 * Pas kontaktowy na dole każdej strony — wszędzie ten sam tekst i te same
 * dwie drogi: zapytanie albo telefon.
 */

import Link from "next/link";

import { getDictionary } from "@/content/dictionary";
import { SITE } from "@/content/site";
import { publicPath, type Locale } from "@/lib/routes";

export function CtaBand({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).cta;

  return (
    <section className="mt-8 bg-basalt">
      <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-x-16 gap-y-8 px-5 py-14 lg:py-20">
        <div>
          <h2 className="max-w-[20ch] text-5xl">{t.heading}</h2>
          <p className="mt-5 max-w-[48ch] text-bone-70">{t.lead}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href={publicPath(locale, ["kontakt"])} className="btn">
            {t.button}
          </Link>
          <a href={`tel:${SITE.phoneRaw}`} className="btn btn--line tabular">
            {SITE.phone}
          </a>
        </div>
      </div>
    </section>
  );
}
