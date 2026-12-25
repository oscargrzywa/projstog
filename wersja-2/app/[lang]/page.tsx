import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CtaBand } from "@/components/CtaBand";
import { JsonLd } from "@/components/JsonLd";
import { Message } from "@/components/Message";
import { OfferList } from "@/components/OfferList";
import { ProfitSite } from "@/components/ProfitSite";
import { Reviews, Stars } from "@/components/Reviews";
import { Section } from "@/components/Section";
import { WorkStage } from "@/components/WorkStage";
import { getDictionary } from "@/content/dictionary";
import { GOOGLE_RATING } from "@/content/reviews";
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

      {/* ------------------------------------------------------------- hero */}
      {/* Obietnica na całą szerokość, a pod nią wiadomość do wysłania. */}
      <section data-nav-overlay className="wrap pt-28 lg:pt-32">
        <h1 className="text-hero tracking-[-0.025em] lg:leading-[0.98]">{t.home.h1}</h1>

        <div className="mt-7 mb-9 flex flex-wrap items-end justify-between gap-x-12 gap-y-5 lg:mt-9 lg:mb-11">
          <p className="max-w-[46ch] text-lg text-bone-70 lg:text-xl lg:leading-normal">{tidy(t.home.lead)}</p>
          <a
            href={SITE.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex min-h-11 items-center gap-3"
          >
            <Stars label={`${GOOGLE_RATING.score} ${t.reviews.starsLabel}`} />
            <span className="line">
              {score}, {GOOGLE_RATING.count} {t.reviews.count}
            </span>
          </a>
        </div>

        <Message locale={lang} />
      </section>

      {/* ------------------------------------------------------- realizacje */}
      <section className="py-16 lg:py-24">
        <div className="wrap mb-10 flex flex-wrap items-baseline justify-between gap-x-10 gap-y-3 lg:mb-14">
          <h2 className="text-6xl">{t.home.work.heading}</h2>
          <Link href={publicPath(lang, ["realizacje"])} className="link hit">
            {t.home.work.all}
          </Link>
        </div>
        <WorkStage
          items={studies.map(({ slug, name, industry, cover }) => ({
            slug,
            name,
            industry,
            cover,
            href: publicPath(lang, ["realizacje", slug]),
          }))}
        />
      </section>

      <Reviews locale={lang} />

      <Section
        heading={t.home.services.heading}
        link={{ label: t.home.services.all, href: publicPath(lang, ["oferta"]) }}
      >
        <ProfitSite locale={lang} moreLabel={t.home.services.profit} />
        <div className="mt-16 lg:mt-28">
          <OfferList locale={lang} categories={categories} />
        </div>
      </Section>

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
