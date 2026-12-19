import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CtaBand } from "@/components/CtaBand";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { WorkGrid } from "@/components/WorkGrid";
import { SITE } from "@/content/site";
import { getPageCopy } from "@/content/pages/blog-page";
import { listCaseStudies } from "@/lib/cms";
import { breadcrumbSchema } from "@/lib/schema";
import { isLocale, metadataAlternates, publicPath } from "@/lib/routes";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};

  const copy = getPageCopy(lang);
  const pl = lang === "pl";

  return {
    title: pl
      ? "Realizacje — strony internetowe dla firm z Podkarpacia | PROJSTOG"
      : "Work — websites built for companies in south-eastern Poland | PROJSTOG",
    description: copy.work.lead,
    alternates: metadataAlternates(lang, ["realizacje"]),
    openGraph: {
      type: "website",
      title: copy.work.title,
      description: copy.work.lead,
      url: publicPath(lang, ["realizacje"]),
      locale: lang,
    },
  };
}

export default async function WorkIndexPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  const copy = getPageCopy(lang);
  const studies = await listCaseStudies(lang);

  return (
    <>
      <JsonLd
        data={breadcrumbSchema(lang, [
          { name: SITE.name, segments: [] },
          { name: copy.work.title, segments: ["realizacje"] },
        ])}
      />

      <PageHero
        crumbsLabel={copy.work.breadcrumbLabel}
        crumbs={[
          { label: copy.work.breadcrumbHome, href: publicPath(lang, []) },
          { label: copy.work.title },
        ]}
        title={copy.work.title}
        lead={<p>{copy.work.lead}</p>}
      />

      <section className="mx-auto max-w-6xl px-5 pt-4 pb-14 lg:pb-20">
        {/* Do paczki klienta idą tylko pola widoczne na kaflu. */}
        <WorkGrid
          label={copy.work.filterLabel}
          filters={copy.work.filters}
          items={studies.map(({ slug, kind, name, industry, cover }) => ({
            slug,
            kind,
            name,
            industry,
            cover,
            href: publicPath(lang, ["realizacje", slug]),
          }))}
        />
      </section>

      <CtaBand locale={lang} />
    </>
  );
}
