import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CtaBand } from "@/components/CtaBand";
import { Inquiry } from "@/components/Inquiry";
import { JsonLd } from "@/components/JsonLd";
import { Reviews, Stars } from "@/components/Reviews";
import { Section } from "@/components/Section";
import { WorkTile } from "@/components/WorkTile";
import { getDictionary } from "@/content/dictionary";
import { GOOGLE_RATING } from "@/content/reviews";
import { SITE } from "@/content/site";
import { listCaseStudies, listPosts, listServiceCategories } from "@/lib/cms";
import { personSchema } from "@/lib/schema";
import { isLocale, metadataAlternates, publicPath } from "@/lib/routes";

/** Realizacje na stronie głównej, w tej kolejności. Reszta na /realizacje. */
const FEATURED = ["uszczelki-podkladki", "apartsea", "skalniak24", "moja-gruzja"];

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

  const featured = FEATURED.flatMap((slug) => studies.filter((s) => s.slug === slug));
  const score = GOOGLE_RATING.score.toLocaleString(lang === "pl" ? "pl-PL" : "en-GB", {
    minimumFractionDigits: 1,
  });

  return (
    <>
      <JsonLd data={personSchema(lang)} />

      {/* ------------------------------------------------------------- hero */}
      {/* Po lewej co i dla kogo, po prawej od razu działanie: pierwsze
          pytanie konfiguratora. Na telefonie dymek idzie pod nagłówek. */}
      <section
        data-nav-overlay
        className="mx-auto grid max-w-6xl gap-x-12 gap-y-10 px-5 pt-28 pb-10 lg:min-h-[min(100svh,44rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,30rem)] lg:items-start lg:pt-40"
      >
        <div>
          <h1 className="text-7xl lg:text-[4.25rem]">{t.home.h1}</h1>
          <p className="mt-6 max-w-[40ch] text-lg leading-relaxed text-bone-70">{t.home.lead}</p>

          <p className="mt-8 hidden lg:block">
            {t.home.orCall}{" "}
            <a href={`tel:${SITE.phoneRaw}`} className="link hit font-semibold whitespace-nowrap tabular">
              {SITE.phone}
            </a>
          </p>
          <a
            href={SITE.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex min-h-11 items-center gap-3 lg:mt-4"
          >
            <Stars label={`${GOOGLE_RATING.score} ${t.reviews.starsLabel}`} />
            <span className="underline-offset-4 hover:underline">
              {score}, {GOOGLE_RATING.count} {t.reviews.count}
            </span>
          </a>
        </div>

        <Inquiry locale={lang} />
      </section>

      {/* ----------------------------------------------------------- oferta */}
      <Section
        heading={t.home.services.heading}
        link={{ label: t.home.services.all, href: publicPath(lang, ["oferta"]) }}
      >
        <ul className="grid gap-x-16 gap-y-9 sm:grid-cols-2">
          {categories.map((category) => (
            <li key={category.slug}>
              <Link href={publicPath(lang, ["oferta", category.slug])} className="group block">
                <h3 className="text-3xl decoration-voltage decoration-2 underline-offset-[0.2em] group-hover:underline">
                  {category.title}
                </h3>
                <p className="mt-2 max-w-[44ch] text-bone-70">{category.short}</p>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      {/* ------------------------------------------------------- realizacje */}
      <Section
        heading={t.home.work.heading}
        link={{ label: t.home.work.all, href: publicPath(lang, ["realizacje"]) }}
      >
        <ul className="grid gap-x-8 gap-y-10 sm:grid-cols-2 sm:gap-y-14">
          {featured.map((study) => (
            <li key={study.slug}>
              <WorkTile
                item={{ ...study, href: publicPath(lang, ["realizacje", study.slug]) }}
              />
            </li>
          ))}
        </ul>
      </Section>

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
                  <h3 className="text-xl underline-offset-4 group-hover:underline">{post.title}</h3>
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
