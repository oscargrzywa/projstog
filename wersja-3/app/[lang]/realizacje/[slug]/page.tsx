import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";

import { CaseFacts } from "@/components/CaseStudy";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { ReviewBubble } from "@/components/ReviewWall";
import { RichText } from "@/components/RichText";
import { Section } from "@/components/Section";
import { CaseImage, WorkTile } from "@/components/WorkTile";
import { REVIEWS } from "@/content/reviews";
import { sceneColors } from "@/content/scene-colors";
import { SITE } from "@/content/site";
import { TODO_MARKER, getPageCopy } from "@/content/pages/blog-page";
import { getCaseStudy, listCaseStudies } from "@/lib/cms";
import { breadcrumbSchema } from "@/lib/schema";
import {
  LOCALES,
  isLocale,
  metadataAlternates,
  publicPath,
  type Locale,
} from "@/lib/routes";

/* Realizacje to zamknięta lista znana w czasie builda. */
export const dynamicParams = false;

export async function generateStaticParams() {
  const byLocale = await Promise.all(
    LOCALES.map(async (lang) => {
      const studies = await listCaseStudies(lang);
      return studies.map((study) => ({ lang, slug: study.slug }));
    })
  );

  return byLocale.flat();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};

  const study = await getCaseStudy(lang, slug);
  if (!study) return {};

  return {
    title: study.seo.title,
    description: study.seo.description,
    alternates: metadataAlternates(lang, ["realizacje", slug]),
    ...(study.seo.noIndex ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      type: "article",
      title: study.seo.title,
      description: study.seo.description,
      url: publicPath(lang, ["realizacje", slug]),
      locale: lang,
      ...(study.seo.ogImage ? { images: [study.seo.ogImage] } : {}),
    },
  };
}

export default async function CaseStudyPage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();

  const locale: Locale = lang;
  const [study, all] = await Promise.all([
    getCaseStudy(locale, slug),
    listCaseStudies(locale),
  ]);
  if (!study) notFound();

  const copy = getPageCopy(locale);
  const colors = sceneColors(study.slug);
  const listHref = publicPath(locale, ["realizacje"]);

  /* Dwie następne wg `order`, z zawinięciem — po ostatniej wraca pierwsza. */
  const index = all.findIndex((item) => item.slug === study.slug);
  const next = [1, 2]
    .map((step) => all[(index + step) % all.length])
    .filter((item) => item.slug !== study.slug);
  const review = REVIEWS.find((item) => item.study === study.slug);

  /* Znacznik zostaje na widoku celowo — luka w treści ma być widoczna
     dla właściciela strony, a nie cicho zamieciona pod dywan. */
  const needsCopy =
    study.outcome.includes(TODO_MARKER) ||
    study.body.some(
      (block) =>
        ("text" in block && block.text.includes(TODO_MARKER)) ||
        ("items" in block && block.items.some((i) => i.includes(TODO_MARKER)))
    );

  return (
    <>
      <JsonLd
        data={breadcrumbSchema(locale, [
          { name: SITE.name, segments: [] },
          { name: copy.work.title, segments: ["realizacje"] },
          { name: study.name, segments: ["realizacje", study.slug] },
        ])}
      />

      <article>
        <PageHero
          style={{ backgroundColor: colors.bg, color: colors.fg }}
          crumbsLabel={copy.work.breadcrumbLabel}
          crumbs={[
            { label: copy.work.breadcrumbHome, href: publicPath(locale, []) },
            { label: copy.work.title, href: listHref },
            { label: study.name },
          ]}
          title={study.name}
          lead={
            <>
              <p>{study.outcome}</p>
              {needsCopy && <p className="mt-5 text-sm text-ink-70">{copy.work.todoNotice}</p>}
            </>
          }
          actions={
            <a href={study.url} target="_blank" rel="noopener" className="btn" style={{ "--btn-bg": colors.fg, "--btn-fg": colors.bg, "--btn-side": "rgb(0 0 0 / 0.35)" } as React.CSSProperties}>
              {copy.work.visitSite}
            </a>
          }
        />

        {study.cover && (
          <div style={{ background: `linear-gradient(${colors.bg} 50%, transparent 50%)` }}>
            <div className="wrap">
            {/* Jedyny obraz z `preload` na stronie — kandydat LCP. */}
            <CaseImage slug={study.slug}>
            <Image
              src={study.cover.src}
              alt={study.cover.alt}
              width={study.cover.width}
              height={study.cover.height}
              preload
              sizes="(min-width: 100rem) 96rem, 94vw"
              className="h-auto w-full rounded-2xl"
            />
            </CaseImage>
            </div>
          </div>
        )}

        <div className="wrap grid  gap-x-16 gap-y-12 py-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:py-20">
          <CaseFacts
            items={[
              { label: copy.work.industry, value: <span className="inline-block first-letter:uppercase">{study.industry}</span> },
              { label: copy.work.location, value: study.location },
              ...(study.tech.length > 0
                ? [{ label: copy.work.tech, value: study.tech.join(", ") }]
                : []),
              {
                label: copy.work.liveAt,
                value: (
                  <a href={study.url} target="_blank" rel="noopener" className="link hit">
                    {study.domain}
                  </a>
                ),
              },
            ]}
          />

          <div>
            <RichText blocks={study.body} />
            {review && (
              <div className="mt-14 max-w-[44rem] rounded-3xl bg-pink p-6 pb-3 lg:p-10 lg:pb-6">
                <ReviewBubble review={review} />
              </div>
            )}
          </div>
        </div>
      </article>

      {next.length > 0 && (
        <Section heading={copy.work.nextStudy} link={{ label: copy.work.backToList, href: listHref }}>
          <ul className="grid gap-x-8 gap-y-10 sm:grid-cols-2">
            {next.map((item) => (
              <li key={item.slug}>
                <WorkTile
                  item={{ ...item, href: publicPath(locale, ["realizacje", item.slug]) }}
                />
              </li>
            ))}
          </ul>
        </Section>
      )}
    </>
  );
}
