import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Blocks } from "@/components/Blocks";
import { CopyValue } from "@/components/CopyValue";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { CEIDG_URL, CONTACT_PAGE } from "@/content/pages/contact";
import { getDictionary } from "@/content/dictionary";
import { SITE } from "@/content/site";
import { serviceBlocks } from "@/components/service-blocks";
import { listServiceCategories } from "@/lib/cms";
import { breadcrumbSchema } from "@/lib/schema";
import { isLocale, metadataAlternates, publicPath } from "@/lib/routes";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};

  const copy = CONTACT_PAGE[lang];
  return {
    title: copy.seo.title,
    description: copy.seo.description,
    alternates: metadataAlternates(lang, ["kontakt"]),
  };
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  const copy = CONTACT_PAGE[lang];
  const t = getDictionary(lang);
  const categories = await listServiceCategories(lang);

  return (
    <>
      <JsonLd
        data={breadcrumbSchema(lang, [
          { name: copy.breadcrumbHome, segments: [] },
          { name: t.nav.contact, segments: ["kontakt"] },
        ])}
      />

      <PageHero
        crumbs={[
          { label: copy.breadcrumbHome, href: publicPath(lang, []) },
          { label: t.nav.contact },
        ]}
        crumbsLabel={copy.crumbsLabel}
        title={copy.h1}
        lead={<p>{copy.lead}</p>}
      />

      {/* Telefon i mail od razu, pod nimi wiadomość do ułożenia. */}
      <section className="bg-sky pb-16 lg:pb-24">
        <div className="wrap">
        <address className="mb-12 flex flex-wrap items-start justify-between gap-x-16 gap-y-7 not-italic lg:mb-16">
          <div>
            <a
              href={`tel:${SITE.phoneRaw}`}
              className="link hit tall text-6xl whitespace-nowrap"
            >
              {SITE.phone}
            </a>
            <p className="mt-2 text-ink-70">{copy.hours}</p>
          </div>
          <a
            href={`mailto:${SITE.email}`}
            className="link hit tall text-5xl"
          >
            {SITE.email}
          </a>
        </address>

        <Blocks locale={lang} blocks={serviceBlocks(categories)} />
        </div>
      </section>

      {/* Dane rejestrowe — identyczne z CEIDG i JSON-LD (NAP). */}
      <section className="bg-paper">
        <div className="wrap py-12">
          <div className="flex flex-wrap items-baseline justify-between gap-x-10 gap-y-2">
            <h2 className="text-4xl">{copy.companyHeading}</h2>
            <a href={CEIDG_URL} target="_blank" rel="noopener noreferrer" className="link hit text-sm">
              {copy.companyLink}
            </a>
          </div>

          <dl className="mt-7 grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr_1.4fr]">
            <div>
              <dt className="text-sm text-ink-70">{copy.companyLabels.name}</dt>
              <dd className="mt-1">{SITE.legalName}</dd>
            </div>
            {[
              { label: copy.companyLabels.nip, value: SITE.nip },
              { label: copy.companyLabels.regon, value: SITE.regon },
            ].map((item) => (
              <div key={item.label}>
                <dt className="text-sm text-ink-70">{item.label}</dt>
                <dd className="mt-1 flex items-center gap-3 tabular">
                  {item.value}
                  <CopyValue
                    value={item.value}
                    label={item.label}
                    copyLabel={copy.copyLabel}
                    copiedLabel={copy.copiedLabel}
                  />
                </dd>
              </div>
            ))}
            <div>
              <dt className="text-sm text-ink-70">{copy.companyLabels.address}</dt>
              <dd className="mt-1">
                {SITE.address.street}
                <br />
                {SITE.address.postalCode} {SITE.address.city}
              </dd>
            </div>
          </dl>
        </div>
      </section>
    </>
  );
}
