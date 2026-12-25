import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CtaBand } from "@/components/CtaBand";
import { JsonLd } from "@/components/JsonLd";
import { OfferList } from "@/components/OfferList";
import { PageHero } from "@/components/PageHero";
import { ProfitSite } from "@/components/ProfitSite";
import { Section } from "@/components/Section";
import { SITE } from "@/content/site";
import { OFFER_PAGE } from "@/content/pages/offer";
import { listServiceCategories, type ServiceCategory } from "@/lib/cms";
import { areaServedSchema, breadcrumbSchema } from "@/lib/schema";
import { isLocale, metadataAlternates, publicPath, type Locale } from "@/lib/routes";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};

  const { seo } = OFFER_PAGE[lang];
  return {
    title: seo.title,
    description: seo.description,
    alternates: metadataAlternates(lang, ["oferta"]),
  };
}

/**
 * Produkt wiodący jako `Service`.
 *
 * Budowany lokalnie, a nie w `lib/schema.ts` — dotyczy wyłącznie tej podstrony,
 * więc nie ma powodu obciążać nim wspólnego modułu. Profil firmy istnieje raz,
 * w root layoucie, a każdy `Service` tylko się do niego odwołuje przez `@id`.
 *
 * `hasOfferCatalog` wymienia cztery obszary usług — dokładnie te, które widać
 * niżej na stronie. Dane strukturalne nie mogą obiecywać więcej niż treść.
 */
function profitSiteSchema(
  locale: Locale,
  categories: ServiceCategory[]
): object {
  const { profit, categories: section } = OFFER_PAGE[locale];
  const absolute = (path: string) => new URL(path, SITE.url).toString();

  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: profit.name,
    description: profit.tagline,
    serviceType:
      locale === "pl" ? "Tworzenie stron internetowych" : "Web design",
    provider: { "@id": `${SITE.url}/#firma` },
    areaServed: areaServedSchema(),
    url: absolute(publicPath(locale, ["oferta"])),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: section.heading,
      itemListElement: categories.map((category) => ({
        "@type": "OfferCatalog",
        name: category.title,
        url: absolute(publicPath(locale, ["oferta", category.slug])),
        itemListElement: category.services.map((service) => ({
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: service.title,
            description: service.summary,
          },
        })),
      })),
    },
  };
}

export default async function OfferPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  const page = OFFER_PAGE[lang];
  const categories = await listServiceCategories(lang);

  return (
    <>
      <JsonLd data={profitSiteSchema(lang, categories)} />
      <JsonLd
        data={breadcrumbSchema(lang, [
          { name: page.breadcrumb.home, segments: [] },
          { name: page.breadcrumb.offer, segments: ["oferta"] },
        ])}
      />

      <PageHero
        crumbsLabel={page.breadcrumb.label}
        crumbs={[
          { label: page.breadcrumb.home, href: publicPath(lang, []) },
          { label: page.breadcrumb.offer },
        ]}
        title={page.h1}
        lead={<p>{page.lead}</p>}
      />

      <section className="wrap pt-10">
        <ProfitSite locale={lang} full />
      </section>

      <Section heading={page.categories.heading}>
        <OfferList locale={lang} categories={categories} />
      </Section>

      {/* ------------------------------------------------------- przebieg */}
      <Section heading={page.process.heading}>
        <ol className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-5">
          {page.process.steps.map((step, index) => (
            <li key={step.name}>
              <h3 className="text-xl">
                {index + 1}. {step.name}
              </h3>
              <p className="mt-2 max-w-[34ch] text-sm leading-relaxed text-bone-70">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </Section>

      <CtaBand locale={lang} />
    </>
  );
}
