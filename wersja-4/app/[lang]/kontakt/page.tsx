import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CopyValue } from "@/components/CopyValue";
import { JsonLd } from "@/components/JsonLd";
import { Picker } from "@/components/Picker";
import { serviceGroups } from "@/components/service-groups";
import { listServiceCategories } from "@/lib/cms";
import { PageHero } from "@/components/PageHero";
import { CEIDG_URL, CONTACT_PAGE } from "@/content/pages/contact";
import { getDictionary } from "@/content/dictionary";
import { SITE } from "@/content/site";
import { breadcrumbSchema } from "@/lib/schema";
import { isLocale, metadataAlternates, publicPath } from "@/lib/routes";
import { tidy } from "@/lib/typography";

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
  const invoice = [
    SITE.legalName,
    SITE.address.street,
    `${SITE.address.postalCode} ${SITE.address.city}`,
    `NIP ${SITE.nip}`,
    `REGON ${SITE.regon}`,
  ].join("\n");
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
      <section className="wrap pt-6 pb-10">
        <address className="mb-12 flex flex-wrap items-start justify-between gap-x-16 gap-y-7 not-italic lg:mb-16">
          <div>
            <a
              href={`tel:${SITE.phoneRaw}`}
              className="link hit font-display text-5xl whitespace-nowrap"
            >
              {SITE.phone}
            </a>
            <p className="mt-2 text-lichen">{copy.hours}</p>
          </div>
          <a
            href={`mailto:${SITE.email}`}
            className="link hit font-display text-3xl"
          >
            {SITE.email}
          </a>
        </address>

        <Picker locale={lang} groups={serviceGroups(categories)} />
      </section>

      {/* Dane rejestrowe — identyczne z CEIDG i JSON-LD (NAP). */}
      <section className="wrap pt-16 pb-20 lg:pt-28 lg:pb-32">
        <div className="invoice">
          <div className="invoice__top">
            <h2 className="text-3xl">{copy.companyHeading}</h2>
            <CopyValue
              value={invoice}
              copyLabel={copy.copyAllLabel}
              copiedLabel={copy.copiedLabel}
              className="btn btn--ink"
            />
          </div>

          <dl>
            <div className="invoice__who">
              <dt className="sr-only">{copy.companyLabels.name}</dt>
              <dd className="invoice__name">{SITE.legalName}</dd>
              <dt className="sr-only">{copy.companyLabels.address}</dt>
              <dd className="invoice__address">
                {tidy(SITE.address.street)}
                <br />
                {SITE.address.postalCode} {SITE.address.city}
              </dd>
            </div>
            {[
              { label: copy.companyLabels.nip, value: SITE.nip, groups: [3, 6, 8] },
              { label: copy.companyLabels.regon, value: SITE.regon, groups: [3, 6] },
            ].map((item) => (
              <div key={item.label} className="invoice__number">
                <dt>{item.label}</dt>
                <dd className="tabular">
                  {/* Odstępy są tylko w wyglądzie, zaznaczony numer kopiuje się bez spacji. */}
                  {[0, ...item.groups].map((from, i) => (
                    <span key={from}>{item.value.slice(from, item.groups[i])}</span>
                  ))}
                </dd>
                <dd>
                  <CopyValue
                    value={item.value}
                    label={item.label}
                    copyLabel={copy.copyLabel}
                    copiedLabel={copy.copiedLabel}
                    className="invoice__copy hit"
                  />
                </dd>
              </div>
            ))}
          </dl>

          <a href={CEIDG_URL} target="_blank" rel="noopener noreferrer" className="invoice__copy hit">
            {copy.companyLink}
          </a>
        </div>
      </section>
    </>
  );
}
