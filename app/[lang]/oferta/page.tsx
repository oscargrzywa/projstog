import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CtaBand } from "@/components/CtaBand";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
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
  const contactHref = publicPath(lang, ["kontakt"]);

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

      {/* --------------------------------------------- produkt wiodący */}
      {/* Jedyny jasny blok na stronie — pakiet ma być widać od razu. */}
      <section id="profit-site" className="mx-auto max-w-6xl px-5 pt-8 pb-10">
        <div className="rounded-3xl bg-bone px-6 py-9 text-obsydian sm:px-10 lg:px-14 lg:py-14">
          <h2 className="text-6xl">{page.profit.name}</h2>
          <p className="mt-4 max-w-[32ch] text-2xl leading-snug">{page.profit.tagline}</p>

          <dl className="mt-10 grid gap-8 sm:grid-cols-3">
            {page.profit.pillars.map((pillar) => (
              <div key={pillar.value}>
                <dt className="text-xl font-bold">{pillar.value}</dt>
                <dd className="mt-1.5 max-w-[30ch]">{pillar.note}</dd>
              </div>
            ))}
          </dl>

          <h3 className="mt-12 text-2xl">{page.profit.includesHeading}</h3>
          <ul className="mt-4 grid gap-x-12 gap-y-2.5 sm:grid-cols-2">
            {page.profit.includes.map((item) => (
              <li key={item} className="flex gap-3">
                <svg
                  viewBox="0 0 16 16"
                  aria-hidden="true"
                  className="mt-1.5 size-4 shrink-0 fill-none stroke-signal stroke-[2.5]"
                >
                  <path d="M2.5 8.5l3.5 3.5L13.5 4" />
                </svg>
                {item}
              </li>
            ))}
          </ul>

          <Link
            href={contactHref}
            className="mt-10 inline-flex min-h-12 items-center rounded-full bg-obsydian px-7 py-3 font-semibold text-bone transition-colors hover:bg-voltage hover:text-obsydian"
          >
            {page.profit.cta}
          </Link>
        </div>
      </section>

      {/* ------------------------------------------------------- usługi */}
      {/* Nazwa obszaru i od razu linki do konkretnych usług. */}
      <Section heading={page.categories.heading}>
        <ul className="grid gap-x-16 gap-y-12 sm:grid-cols-2">
          {categories.map((category) => {
            const href = publicPath(lang, ["oferta", category.slug]);
            return (
              <li key={category.slug}>
                <h3 className="text-3xl">
                  <Link
                    href={href}
                    className="decoration-voltage decoration-2 underline-offset-[0.2em] hover:underline"
                  >
                    {category.title}
                  </Link>
                </h3>
                <ul className="mt-3">
                  {category.services.map((service) => (
                    <li key={service.slug}>
                      <Link
                        href={`${href}#${service.slug}`}
                        className="inline-flex min-h-11 items-center text-bone-70 underline-offset-4 transition-colors hover:text-bone hover:underline sm:min-h-9"
                      >
                        {service.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ul>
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
