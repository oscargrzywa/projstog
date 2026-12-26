import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CompanyCard } from "@/components/CompanyCard";
import { JsonLd } from "@/components/JsonLd";
import { Picker } from "@/components/Picker";
import { serviceGroups } from "@/components/service-groups";
import { listServiceCategories } from "@/lib/cms";
import { PageHero } from "@/components/PageHero";
import { CONTACT_PAGE } from "@/content/pages/contact";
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

      <CompanyCard locale={lang} />
    </>
  );
}
