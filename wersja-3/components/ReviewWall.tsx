/**
 * Opinie z Google jako ściana dymków. Wszystkie w całości, 1:1, z nazwiskiem.
 * Treść zostaje po polsku także w wersji EN.
 */

import Link from "next/link";

import { getDictionary } from "@/content/dictionary";
import { GOOGLE_RATING, REVIEWS, type Review } from "@/content/reviews";
import { SITE } from "@/content/site";
import { publicPath, type Locale } from "@/lib/routes";
import { tidy } from "@/lib/typography";

/** Ostatnie zdanie opinii jest jej nagłówkiem — tak jest ułożona treść. */
export function ReviewBubble({ review, seeWork }: { review: Review; seeWork?: { label: string; href: string } }) {
  const rest = review.messages.slice(0, -1).join(" ");
  const strong = review.messages.at(-1) ?? "";
  return (
    <figure className="break-inside-avoid pb-3">
      <blockquote lang="pl" className="bubble p-6 lg:p-8">
        {rest && <p>{rest}</p>}
        <p className={`text-3xl tall leading-[0.95] ${rest ? "mt-4" : ""}`}>{tidy(strong)}</p>
      </blockquote>
      <figcaption className="-mt-7 pl-14 font-bold">
        {review.name}
        {seeWork && (
          <Link href={seeWork.href} className="link hit ml-4 font-medium">
            {seeWork.label}
          </Link>
        )}
      </figcaption>
    </figure>
  );
}

export function ReviewWall({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).reviews;
  const score = GOOGLE_RATING.score.toLocaleString(locale === "pl" ? "pl-PL" : "en-GB", {
    minimumFractionDigits: 1,
  });

  return (
    <section className="bg-pink py-16 lg:py-28">
      <div className="wrap">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-4 lg:mb-16">
          <h2 className="text-7xl">{t.heading}</h2>
          <a href={SITE.mapsUrl} target="_blank" rel="noopener noreferrer" className="link hit text-xl font-bold">
            {score}/5, {GOOGLE_RATING.count} {t.count}
          </a>
        </div>
        <div className="gap-x-6 md:columns-2 xl:columns-3">
          {REVIEWS.map((review) => (
            <ReviewBubble
              key={review.name}
              review={review}
              seeWork={
                review.study
                  ? { label: t.seeWork, href: publicPath(locale, ["realizacje", review.study]) }
                  : undefined
              }
            />
          ))}
        </div>
      </div>
    </section>
  );
}
