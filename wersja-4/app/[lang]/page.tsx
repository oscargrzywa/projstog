import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Cinema } from "@/components/Cinema";
import { CtaBand } from "@/components/CtaBand";
import { Hero } from "@/components/Hero";
import { JsonLd } from "@/components/JsonLd";
import { MarkSlot } from "@/components/MarkSlot";
import { OfferList } from "@/components/OfferList";
import { Picker } from "@/components/Picker";
import { Profit } from "@/components/Profit";
import { Reviews } from "@/components/Reviews";
import { Section } from "@/components/Section";
import { serviceGroups } from "@/components/service-groups";
import { getDictionary } from "@/content/dictionary";
import { OFFER_PAGE } from "@/content/pages/offer";
import { GOOGLE_RATING } from "@/content/reviews";
import { sceneColors } from "@/content/scene-colors";
import { SITE } from "@/content/site";
import { listCaseStudies, listPosts, listServiceCategories } from "@/lib/cms";
import { personSchema } from "@/lib/schema";
import { isLocale, metadataAlternates, publicPath } from "@/lib/routes";
import { tidy } from "@/lib/typography";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};

  /* ⚠ Rzeszów zostaje w tytule i opisie (decyzja właściciela 2026-12-19:
     „zostaw dla Google"), choć w treści strony go nie ma. */
  const pl = lang === "pl";
  return {
    title: pl
      ? "Strony internetowe Rzeszów | PROJSTOG"
      : "Web design in Rzeszów and across Poland | PROJSTOG",
    description: pl
      ? "Strony internetowe i sklepy dla firm z Rzeszowa i całej Polski. Zakres, termin i cenę znasz przed startem, a przez cały projekt masz jeden kontakt."
      : "Websites and online stores for businesses in Rzeszów and across Poland. You know the scope, deadline and price before we start, with one contact throughout.",
    alternates: metadataAlternates(lang, []),
  };
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  const t = getDictionary(lang);
  const [categories, studies, posts] = await Promise.all([
    listServiceCategories(lang),
    listCaseStudies(lang),
    listPosts(lang),
  ]);

  const score = GOOGLE_RATING.score.toLocaleString(lang === "pl" ? "pl-PL" : "en-GB", {
    minimumFractionDigits: 1,
  });

  return (
    <>
      <JsonLd data={personSchema(lang)} />

      <Hero title={t.home.h1}>
        <p className="text-xl leading-snug">{tidy(t.home.lead)}</p>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
          <a href="#zapytanie" className="btn fill">
            {t.home.services.build}
          </a>
          <a href={SITE.mapsUrl} target="_blank" rel="noopener noreferrer" className="link hit">
            {score}/5, {GOOGLE_RATING.count} {t.reviews.count}
          </a>
        </div>
      </Hero>

      <Cinema
        heading={t.home.work.heading}
        open={t.home.services.open}
        all={{ label: t.home.work.all, href: publicPath(lang, ["realizacje"]) }}
        items={studies.map(({ slug, name, industry, cover }) => ({
          slug,
          name,
          industry,
          cover,
          tint: sceneColors(slug).light,
          href: publicPath(lang, ["realizacje", slug]),
        }))}
      />

      <Section
        heading={OFFER_PAGE[lang].categories.heading}
        link={{ label: t.home.services.all, href: publicPath(lang, ["oferta"]) }}
      >
        <OfferList locale={lang} categories={categories} brief />
      </Section>

      <section id="zapytanie" className="wrap scroll-mt-20 pt-20 pb-12 lg:pt-32 lg:pb-24">
        <div className="mb-10 grid items-center gap-x-12 lg:mb-16 lg:grid-cols-[3fr_2fr]">
          <h2 className="max-w-[10ch] text-7xl">{t.home.services.build}</h2>
          <MarkSlot kind="picks" className="aspect-[1.7]" />
        </div>
        <Picker locale={lang} groups={serviceGroups(categories)} />
      </section>

      <Profit locale={lang} more={t.home.services.all} />

      <Reviews locale={lang} />

      {/* ------------------------------------------------------------- blog */}
      {posts.length > 0 && (
        <Section
          heading={t.home.blog.heading}
          link={{ label: t.home.blog.all, href: publicPath(lang, ["blog"]) }}
        >
          <ul className="grid gap-8 md:grid-cols-3">
            {posts.slice(0, 3).map((post) => (
              <li key={post.slug}>
                <Link href={publicPath(lang, ["blog", post.slug])} className="group block">
                  <h3 className="text-xl">
                    <span className="line">{post.title}</span>
                  </h3>
                  <p className="mt-2 text-sm text-lichen">{post.excerpt}</p>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <CtaBand locale={lang} />
    </>
  );
}
