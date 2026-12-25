/**
 * Nawigacja: dwa klocki przyklejone do góry ekranu. Lewy to logo, prawy to
 * linki i przycisk. Linki są w HTML-u z serwera, klient dokłada tylko
 * zaznaczenie podstrony, menu na telefonie i język z adresu.
 */

import Link from "next/link";

import "./nav.css";

import { LanguageSwitcher } from "./LanguageSwitcher";
import { Logo } from "./Logo";
import { MobileMenu } from "./MobileMenu";
import { NavLink } from "./NavLink";
import { getDictionary } from "@/content/dictionary";
import { SITE } from "@/content/site";
import { listPosts } from "@/lib/cms";
import { publicPath, type Locale } from "@/lib/routes";

export async function Nav({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  /* Pusty blog nie trafia do menu (content/posts.ts). */
  const hasBlog = (await listPosts(locale)).length > 0;
  const links = [
    { label: t.nav.offer, segment: "oferta" },
    { label: t.nav.work, segment: "realizacje" },
    ...(hasBlog ? [{ label: t.nav.blog, segment: "blog" }] : []),
    { label: t.nav.contact, segment: "kontakt" },
  ];

  return (
    <header className="nav" data-menu-open="false">
      <Link href={publicPath(locale)} className="nav__logo">
        <Logo className="h-6 w-auto lg:h-7" />
      </Link>

      <div className="nav__bar">
        <nav aria-label={t.a11y.mainNav} className="nav__links">
          <ul>
            {links.map((link) => (
              <li key={link.segment}>
                <NavLink href={publicPath(locale, [link.segment])} label={link.label} segment={link.segment} />
              </li>
            ))}
          </ul>
        </nav>
        <LanguageSwitcher locale={locale} label={t.a11y.switchLanguage} />
        <Link href={publicPath(locale, ["kontakt"])} className="nav__cta">
          {t.nav.cta}
        </Link>
        <MobileMenu openLabel={t.a11y.openMenu} closeLabel={t.a11y.closeMenu}>
          <nav aria-label={t.a11y.mainNav}>
            <ul>
              {links.map((link) => (
                <li key={link.segment}>
                  <NavLink
                    href={publicPath(locale, [link.segment])}
                    label={link.label}
                    segment={link.segment}
                    variant="overlay"
                  />
                </li>
              ))}
            </ul>
          </nav>
          <div className="grid gap-4">
            <a href={`tel:${SITE.phoneRaw}`} className="btn btn--line tabular">
              {SITE.phone}
            </a>
            <Link href={publicPath(locale, ["kontakt"])} className="btn">
              {t.nav.cta}
            </Link>
          </div>
        </MobileMenu>
      </div>
    </header>
  );
}
