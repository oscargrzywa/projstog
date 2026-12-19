import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CopyValue } from "@/components/CopyValue";
import { Inquiry } from "@/components/Inquiry";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { CEIDG_URL, CONTACT_PAGE } from "@/content/pages/contact";
import { getDictionary } from "@/content/dictionary";
import { SITE } from "@/content/site";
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

      {/* Dwie drogi obok siebie: telefon i mail po lewej, pytania po prawej. */}
      <section className="mx-auto grid max-w-6xl gap-x-16 gap-y-10 px-5 pt-6 pb-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,36rem)] lg:pb-20">
        <address className="grid content-start gap-7 not-italic lg:pt-4">
          <div>
            <a
              href={`tel:${SITE.phoneRaw}`}
              className="link hit font-display text-4xl font-semibold whitespace-nowrap [word-spacing:0.14em]"
            >
              {SITE.phone}
            </a>
            <p className="mt-2 text-lichen">{copy.hours}</p>
          </div>
          <a
            href={`mailto:${SITE.email}`}
            className="link hit justify-self-start font-display text-3xl font-semibold"
          >
            {SITE.email}
          </a>
        </address>

        <Inquiry locale={lang} />
      </section>

      {/* Dane rejestrowe — identyczne z CEIDG i JSON-LD (NAP). */}
      <section className="bg-basalt">
        <div className="mx-auto max-w-6xl px-5 py-12">
          <div className="flex flex-wrap items-baseline justify-between gap-x-10 gap-y-2">
            <h2 className="text-2xl">{copy.companyHeading}</h2>
            <a href={CEIDG_URL} target="_blank" rel="noopener noreferrer" className="link hit text-sm">
              {copy.companyLink}
            </a>
          </div>

          <dl className="mt-7 grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr_1.4fr]">
            <div>
              <dt className="text-sm text-lichen">{copy.companyLabels.name}</dt>
              <dd className="mt-1">{SITE.legalName}</dd>
            </div>
            {[
              { label: copy.companyLabels.nip, value: SITE.nip },
              { label: copy.companyLabels.regon, value: SITE.regon },
            ].map((item) => (
              <div key={item.label}>
                <dt className="text-sm text-lichen">{item.label}</dt>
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
              <dt className="text-sm text-lichen">{copy.companyLabels.address}</dt>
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
