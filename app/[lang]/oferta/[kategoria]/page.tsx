import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CtaBand } from "@/components/CtaBand";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/Section";
import { SITE } from "@/content/site";
import { OFFER_CATEGORY_PAGE } from "@/content/pages/offer";
import {
  getServiceCategory,
  listServiceCategories,
  type ServiceCategory,
} from "@/lib/cms";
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
        title={category.title}
        lead={<p>{category.lead}</p>}
      />

      {/* ------------------------------------------------------- usługi */}
      {/* Nazwa po lewej, co dostajesz po prawej. Kotwice z /oferta. */}
      <ul className="mx-auto max-w-6xl px-5 pt-10 pb-6">
        {category.services.map((service) => (
          <li
            key={service.slug}
            id={service.slug}
            className="grid scroll-mt-24 gap-x-16 gap-y-5 py-9 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)] lg:py-12"
          >
            <div>
              <h2 className="text-4xl">{service.title}</h2>
              <p className="mt-3 max-w-[46ch] text-bone-70">{service.summary}</p>
            </div>
            <ul className="grid content-start gap-3">
              {service.bullets.map((bullet) => (
                <li key={bullet} className="flex max-w-[60ch] gap-3">
                  <svg
                    viewBox="0 0 16 16"
                    aria-hidden="true"
                    className="mt-1.5 size-4 shrink-0 fill-none stroke-voltage stroke-2"
                  >
                    <path d="M2.5 8.5l3.5 3.5L13.5 4" />
                  </svg>
                  {bullet}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>

      <Section
        heading={page.other}
        link={{ label: page.backToOffer, href: publicPath(lang, ["oferta"]) }}
      >
        <ul className="grid gap-x-10 gap-y-8 sm:grid-cols-3">
          {others.map((other) => (
            <li key={other.slug}>
              <Link href={publicPath(lang, ["oferta", other.slug])} className="group block">
                <h3 className="text-2xl decoration-voltage decoration-2 underline-offset-[0.2em] group-hover:underline">
                  {other.title}
                </h3>
                <p className="mt-2 text-sm text-bone-70">{other.short}</p>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <CtaBand locale={lang} />
    </>
  );
}
