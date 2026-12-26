import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CtaBand } from "@/components/CtaBand";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/Section";
import { AREA_LIGHT } from "@/content/scene-colors";
import { ServiceDemo } from "@/components/ServiceDemo";
import { SITE } from "@/content/site";
import { OFFER_CATEGORY_PAGE } from "@/content/pages/offer";
import {
  getServiceCategory,
  listServiceCategories,
  type ServiceCategory,
} from "@/lib/cms";
import { tidy } from "@/lib/typography";
import { areaServedSchema, breadcrumbSchema } from "@/lib/schema";
import {
  DEFAULT_LOCALE,
  LOCALES,
  isLocale,
  metadataAlternates,
  publicPath,
  type Locale,
} from "@/lib/routes";

type RouteParams = { lang: string; kategoria: string };

/**
 * Iloczyn: 2 języki × 4 kategorie = 8 podstron prerenderowanych przy buildzie.
 *
 * Slugi kategorii są IDENTYCZNE w obu językach — tłumaczy je dopiero `SEGMENTS`
 * w `lib/routes.ts` przy składaniu publicznego adresu. Dlatego listę wystarczy
 * pobrać raz, dla języka podstawowego.
 */
export async function generateStaticParams() {
  const categories = await listServiceCategories(DEFAULT_LOCALE);

  return LOCALES.flatMap((lang) =>
    categories.map((category) => ({ lang, kategoria: category.slug }))
  );
}

/* Poza tymi ośmioma kombinacjami nic nie istnieje — żadnego renderu na żądanie. */
export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<RouteParams>;
}): Promise<Metadata> {
  const { lang, kategoria } = await params;
  if (!isLocale(lang)) return {};

  const category = await getServiceCategory(lang, kategoria);
  if (!category) return {};

  return {
    title: category.seo.title,
    description: category.seo.description,
    alternates: metadataAlternates(lang, ["oferta", category.slug]),
  };
}

/**
 * Kategoria usług jako `Service`.
 *
 * Budowana lokalnie zamiast w `lib/schema.ts` — dotyczy wyłącznie tego route'u.
 * `provider` wskazuje przez `@id` na profil
 * firmy wystawiony raz w root layoucie, zamiast powielać dane NAP.
 *
 * `hasOfferCatalog` wymienia dokładnie te usługi, które widać na stronie —
 * dane strukturalne niezgodne z treścią widoczną łamią wytyczne Google.
 */
function categoryServiceSchema(
  locale: Locale,
  category: ServiceCategory
): object {
  const absolute = (path: string) => new URL(path, SITE.url).toString();

  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: category.title,
    description: category.seo.description,
    serviceType: category.title,
    provider: { "@id": `${SITE.url}/#firma` },
    areaServed: areaServedSchema(),
    url: absolute(publicPath(locale, ["oferta", category.slug])),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: category.title,
      itemListElement: category.services.map((service) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: service.title,
          description: service.summary,
        },
      })),
    },
  };
}

export default async function ServiceCategoryPage({
  params,
}: {
  params: Promise<RouteParams>;
}) {
  const { lang, kategoria } = await params;
  if (!isLocale(lang)) notFound();

  const [category, all] = await Promise.all([
    getServiceCategory(lang, kategoria),
    listServiceCategories(lang),
  ]);
  if (!category) notFound();

  const page = OFFER_CATEGORY_PAGE[lang];
  const others = all.filter((c) => c.slug !== category.slug);

  return (
    <>
      <JsonLd data={categoryServiceSchema(lang, category)} />
      <JsonLd
        data={breadcrumbSchema(lang, [
          { name: page.breadcrumb.home, segments: [] },
          { name: page.breadcrumb.offer, segments: ["oferta"] },
          { name: category.title, segments: ["oferta", category.slug] },
        ])}
      />

      <PageHero
        crumbsLabel={page.breadcrumb.label}
        crumbs={[
          { label: page.breadcrumb.home, href: publicPath(lang, []) },
          { label: page.breadcrumb.offer, href: publicPath(lang, ["oferta"]) },
          { label: category.title },
        ]}
        title={tidy(category.title)}
        lead={<p>{category.lead}</p>}
        light={AREA_LIGHT[category.slug]}
      />

      {/* ------------------------------------------------------- usługi */}
      {/* Po lewej co dostajesz, po prawej jak to działa. Kotwice z /oferta. */}
      <ul className="wrap grid gap-20 pt-10 pb-16 lg:gap-36 lg:pb-24">
        {category.services.map((service) => (
          <li key={service.slug} id={service.slug} className="grid scroll-mt-28 items-center gap-x-20 gap-y-10 lg:grid-cols-2">
            <div>
              <h2 className="text-6xl">{tidy(service.title)}</h2>
              <p className="mt-5 max-w-[44ch] text-lg text-bone-70">{tidy(service.summary)}</p>
              <ul className="mt-8 grid gap-4">
                {service.bullets.map((bullet) => (
                  <li key={bullet} className="flex max-w-[54ch] gap-3">
                    <svg
                      viewBox="0 0 16 16"
                      aria-hidden="true"
                      className="mt-1.5 size-4 shrink-0 fill-none stroke-voltage stroke-2"
                    >
                      <path d="M2.5 8.5l3.5 3.5L13.5 4" />
                    </svg>
                    {tidy(bullet)}
                  </li>
                ))}
              </ul>
            </div>
            <ServiceDemo locale={lang} service={service.slug} />
          </li>
        ))}
      </ul>

      <Section
        heading={page.other}
        link={{ label: page.backToOffer, href: publicPath(lang, ["oferta"]) }}
      >
        <ul>
          {others.map((other) => (
            <li key={other.slug}>
              <Link
                href={publicPath(lang, ["oferta", other.slug])}
                className="group flex flex-wrap items-baseline justify-between gap-x-10 gap-y-1 border-t border-bone-12 py-6"
              >
                <span className="text-3xl">
                  <span className="line">{tidy(other.title)}</span>
                </span>
                <span className="text-bone-70">{tidy(other.short)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <CtaBand locale={lang} />
    </>
  );
}
