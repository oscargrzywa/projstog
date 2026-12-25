/**
 * Zakończenie strony: zaproszenie, numer na całą szerokość i dane firmy.
 *
 * ⚠ Celowo bez listy obsługiwanych miast (keyword stuffing według Google).
 * Jedyna lokalizacja to adres z CEIDG (NAP).
 */

import Link from "next/link";

import { CookieSettings } from "./CookieConsent";
import { getDictionary } from "@/content/dictionary";
import { SITE } from "@/content/site";
import { listPosts, listServiceCategories } from "@/lib/cms";
import { publicPath, type Locale } from "@/lib/routes";
import { tidy } from "@/lib/typography";

export async function Footer({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const [categories, posts] = await Promise.all([listServiceCategories(locale), listPosts(locale)]);
  const links = [
    ...categories.map((category) => ({ label: category.title, segments: ["oferta", category.slug] })),
    { label: t.nav.work, segments: ["realizacje"] },
    ...(posts.length > 0 ? [{ label: t.nav.blog, segments: ["blog"] }] : []),
    { label: t.nav.contact, segments: ["kontakt"] },
  ];

  return (
    <footer className="bg-ink pt-16 pb-8 text-paper lg:pt-24">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-x-16 gap-y-5">
          <h2 className="max-w-[14ch] text-6xl">{tidy(t.cta.heading)}</h2>
          <p className="max-w-[40ch] text-xl leading-snug">{tidy(t.cta.lead)}</p>
        </div>
        <a href={`tel:${SITE.phoneRaw}`} className="footer-phone tall tabular">
          {SITE.phone}
        </a>

        <div className="grid gap-x-12 gap-y-10 lg:grid-cols-[2fr_1fr_1fr]">
          <nav aria-label={t.a11y.footerNav}>
            <ul className="gap-x-10 sm:columns-2">
              {links.map((link) => (
                <li key={link.segments.join("/")} className="break-inside-avoid">
                  <Link href={publicPath(locale, link.segments)} className="group flex min-h-11 items-center font-semibold">
                    <span className="line">{link.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <a href={`mailto:${SITE.email}`} className="link hit self-start text-xl font-bold">
            {SITE.email}
          </a>
          {/* Adres i NIP spójne z CEIDG i wizytówką Google Moja Firma. */}
          <address className="not-italic">
            {SITE.legalName}
            <br />
            {SITE.address.street}
            <br />
            {SITE.address.postalCode} {SITE.address.city}
            <br />
            NIP {SITE.nip}
          </address>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-x-8 gap-y-2 text-sm">
          <p>
            © {new Date().getFullYear()} {SITE.legalName}. {t.footer.rights}
          </p>
          <div className="flex flex-wrap gap-x-6">
            <Link href={publicPath(locale, ["polityka-prywatnosci"])} className="link inline-flex min-h-11 items-center">
              {t.footer.privacy}
            </Link>
            {/* Tylko gdy działa GA — bez niego nie ma o czym decydować. */}
            {process.env.NEXT_PUBLIC_GA_ID && (
              <CookieSettings label={t.footer.cookies} className="link inline-flex min-h-11 cursor-pointer items-center" />
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
