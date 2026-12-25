/** Opinie z Google jak napisy końcowe: nazwisko po lewej, słowa po prawej. 1:1. */

import Link from "next/link";

import { getDictionary } from "@/content/dictionary";
import { GOOGLE_RATING, REVIEWS, type Review } from "@/content/reviews";
import { SITE } from "@/content/site";
import { publicPath, type Locale } from "@/lib/routes";
import { tidy } from "@/lib/typography";

/** Ostatnie zdanie opinii jest jej puentą, tak jest ułożona treść. */
export function Quote({ review }: { review: Review }) {
  const rest = review.messages.slice(0, -1).join(" ");
  return (
    <blockquote lang="pl" className="max-w-[46rem]">
      <p className="font-display text-3xl leading-tight font-medium text-balance">{tidy(review.messages.at(-1) ?? "")}</p>
      {rest && <p className="mt-3 text-bone-70">{rest}</p>}
    </blockquote>
  );
}

export function Credits({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).reviews;
  const score = GOOGLE_RATING.score.toLocaleString(locale === "pl" ? "pl-PL" : "en-GB", { minimumFractionDigits: 1 });

  return (
    <section className="wrap py-20 lg:py-36">
      <div className="grid gap-x-16 gap-y-3 lg:grid-cols-2">
        <h2 className="text-6xl lg:text-right">{t.heading}</h2>
        <a href={SITE.mapsUrl} target="_blank" rel="noopener noreferrer" className="link hit self-end text-lg lg:justify-self-start">
          {score}/5, {GOOGLE_RATING.count} {t.count}
        </a>
      </div>
      <ul className="mt-14 grid gap-12 lg:mt-24 lg:gap-16">
        {REVIEWS.map((review) => (
          <li key={review.name} className="grid gap-x-16 gap-y-3 lg:grid-cols-2">
            <div className="lg:pt-1 lg:text-right">
              <p className="text-xl">{review.name}</p>
              {review.study && (
                <Link href={publicPath(locale, ["realizacje", review.study])} className="link hit mt-1 inline-block text-bone-70">
                  {t.seeWork}
                </Link>
              )}
            </div>
            <Quote review={review} />
          </li>
        ))}
      </ul>
    </section>
  );
}
