import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { CtaBand } from "@/components/CtaBand";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { SITE } from "@/content/site";
import { formatDate, getPageCopy } from "@/content/pages/blog-page";
import { listPosts } from "@/lib/cms";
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
      ? "Blog — strony internetowe, SEO lokalne, automatyzacje | PROJSTOG"
      : "Blog — websites, local SEO and automation | PROJSTOG",
    description: copy.blog.lead,
    alternates: metadataAlternates(lang, ["blog"]),
    openGraph: {
      type: "website",
      title: copy.blog.title,
      description: copy.blog.lead,
      url: publicPath(lang, ["blog"]),
      locale: lang,
    },
  };
}

export default async function BlogIndexPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  const copy = getPageCopy(lang);
  /* Źródło zwraca listę już posortowaną malejąco po dacie publikacji. */
  const posts = await listPosts(lang);
  /* Pusty blog nie ma czego pokazać ani Google, ani klientowi. */
  if (posts.length === 0) redirect(publicPath(lang));

  return (
    <>
      <JsonLd
        data={breadcrumbSchema(lang, [
          { name: SITE.name, segments: [] },
          { name: copy.blog.title, segments: ["blog"] },
        ])}
      />

      <PageHero
        crumbsLabel={copy.blog.breadcrumbLabel}
        crumbs={[
          { label: copy.blog.breadcrumbHome, href: publicPath(lang, []) },
          { label: copy.blog.title },
        ]}
        title={copy.blog.title}
        lead={<p>{copy.blog.lead}</p>}
      />

      <ul className="mx-auto grid max-w-6xl gap-12 px-5 py-14 lg:py-20">
        {posts.map((post) => (
          <li key={post.slug}>
            <Link href={publicPath(lang, ["blog", post.slug])} className="group block">
              <h2 className="max-w-[26ch] text-4xl decoration-voltage decoration-2 underline-offset-[0.2em] group-hover:underline">
                {post.title}
              </h2>
              <p className="mt-3 max-w-[62ch] leading-relaxed text-bone-70">{post.excerpt}</p>
              <p className="mt-3 text-sm text-lichen">
                <time dateTime={post.publishedAt}>{formatDate(lang, post.publishedAt)}</time>,{" "}
                {post.readingMinutes} {copy.blog.readingTime}
              </p>
            </Link>
          </li>
        ))}
      </ul>

      <CtaBand locale={lang} />
    </>
  );
}
