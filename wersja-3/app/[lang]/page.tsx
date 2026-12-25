import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Blocks } from "@/components/Blocks";
import { JsonLd } from "@/components/JsonLd";
import { Mark3D } from "@/components/Mark3D";
import { Profit } from "@/components/Profit";
import { ReviewWall } from "@/components/ReviewWall";
import { Scenes } from "@/components/Scenes";
import { Section } from "@/components/Section";
import { serviceBlocks } from "@/components/service-blocks";
import { getDictionary } from "@/content/dictionary";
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

      <section className="hero">
        <h1 className="hero__title">{t.home.h1}</h1>
        <div className="hero__text">
          <p className="text-xl leading-snug font-medium">{tidy(t.home.lead)}</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
            <a href="#zapytanie" className="btn">
              {t.home.services.build}
            </a>
            <a href={SITE.mapsUrl} target="_blank" rel="noopener noreferrer" className="link hit font-bold">
              {score}/5, {GOOGLE_RATING.count} {t.reviews.count}
            </a>
          </div>
        </div>
        <Mark3D replayLabel={t.home.services.replay} />
      </section>

      <Scenes
        heading={t.home.work.heading}
        open={t.home.services.open}
        all={{ label: t.home.work.all, href: publicPath(lang, ["realizacje"]) }}
        items={studies.map(({ slug, name, industry, cover }) => ({
          slug,
          name,
          industry,
          cover,
          colors: sceneColors(slug),
          href: publicPath(lang, ["realizacje", slug]),
        }))}
      />

      <section id="zapytanie" className="scroll-mt-4 overflow-clip bg-sky py-16 lg:py-24">
        <div className="wrap">
          <h2 className="mb-8 text-7xl lg:mb-10">{t.home.services.blocks}</h2>
          <Blocks locale={lang} blocks={serviceBlocks(categories)} />
        </div>
      </section>

      <Profit locale={lang} more={t.home.services.all} />

      <ReviewWall locale={lang} />

      {/* ------------------------------------------------------------- blog */}
      {posts.length > 0 && (
        <Section heading={t.home.blog.heading} link={{ label: t.home.blog.all, href: publicPath(lang, ["blog"]) }}>
          <ul className="grid gap-8 md:grid-cols-3">
            {posts.slice(0, 3).map((post) => (
              <li key={post.slug}>
                <Link href={publicPath(lang, ["blog", post.slug])} className="group block">
                  <h3 className="text-3xl">
                    <span className="line">{post.title}</span>
                  </h3>
                  <p className="mt-2">{post.excerpt}</p>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </>
  );
}
