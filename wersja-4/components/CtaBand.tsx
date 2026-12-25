/** Ostatnie ujęcie każdej strony: znak, zaproszenie i numer na całą szerokość. */

import Link from "next/link";

import { MarkSlot } from "@/components/MarkSlot";
import { getDictionary } from "@/content/dictionary";
import { SITE } from "@/content/site";
import { publicPath, type Locale } from "@/lib/routes";
import { tidy } from "@/lib/typography";

export function CtaBand({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).cta;

  return (
    <section className="wrap pt-20 pb-12 lg:pt-32 lg:pb-20">
      <div className="grid items-center gap-x-12 lg:grid-cols-[3fr_2fr]">
        <div>
          <h2 className="max-w-[13ch] text-7xl">{tidy(t.heading)}</h2>
          <p className="mt-6 max-w-[44ch] text-lg text-bone-70">{tidy(t.lead)}</p>
          <Link href={publicPath(locale, ["kontakt"])} className="btn fill mt-8">
            {t.button}
          </Link>
        </div>
        <MarkSlot className="aspect-[1.7]" />
      </div>
      <a href={`tel:${SITE.phoneRaw}`} className="cta-phone tabular">
        {SITE.phone}
      </a>
    </section>
  );
}
