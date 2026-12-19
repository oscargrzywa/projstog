/**
 * Opinie z Google jako dymki — ten sam kształt, co konfigurator zapytania,
 * bo tu też ktoś mówi. Ocena i link po lewej, wypowiedzi po prawej.
 *
 * Pierwsze cztery widać od razu, reszta w <details>: jest w HTML-u, ale nie
 * wydłuża strony. Treść zostaje po polsku także w wersji EN.
 * Bez `aggregateRating` w JSON-LD — powód w lib/schema.ts.
 */

import { getDictionary } from "@/content/dictionary";
import { GOOGLE_RATING, REVIEWS, type Review } from "@/content/reviews";
import { SITE } from "@/content/site";
import type { Locale } from "@/lib/routes";

const VISIBLE = 4;

export function ReviewBubble({ review }: { review: Review }) {
  return (
    <figure className="break-inside-avoid pb-6">
      <blockquote
        lang="pl"
        className="bubble bubble--dark px-6 py-5 leading-relaxed"
      >
        {review.text}
      </blockquote>
      <figcaption className="font-medium">{review.name}</figcaption>
    </figure>
  );
}

export function Reviews({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).reviews;
  const score = GOOGLE_RATING.score.toLocaleString(locale === "pl" ? "pl-PL" : "en-GB", {
    minimumFractionDigits: 1,
  });

  return (
    <section className="mx-auto grid max-w-6xl gap-x-16 gap-y-10 px-5 py-14 lg:grid-cols-[17rem_minmax(0,1fr)] lg:py-20">
      <div className="lg:sticky lg:top-28 lg:self-start">
        <h2 className="text-5xl">{t.heading}</h2>
        <p className="mt-6 flex items-center gap-3">
          <span className="font-display text-5xl leading-none font-semibold tabular">{score}</span>
          <span>
            <Stars label={`${GOOGLE_RATING.score} ${t.starsLabel}`} />
            <span className="block text-sm text-lichen">
              {GOOGLE_RATING.count} {t.count}
            </span>
          </span>
        </p>
        <a
          href={SITE.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="link hit mt-6 inline-block"
        >
          {t.all}
        </a>
      </div>

      <div>
        <div className="gap-6 md:columns-2">
          {REVIEWS.slice(0, VISIBLE).map((review) => (
            <ReviewBubble key={review.name} review={review} />
          ))}
        </div>

        <details className="group">
          <summary className="btn btn--line list-none group-open:hidden [&::-webkit-details-marker]:hidden">
            {t.more} ({REVIEWS.length - VISIBLE})
          </summary>
          <div className="gap-6 md:columns-2">
            {REVIEWS.slice(VISIBLE).map((review) => (
              <ReviewBubble key={review.name} review={review} />
            ))}
          </div>
        </details>
      </div>
    </section>
  );
}

export function Stars({ label }: { label: string }) {
  return (
    <svg viewBox="0 0 100 18" role="img" aria-label={label} className="block h-[1.1rem] w-auto fill-voltage">
      {[0, 1, 2, 3, 4].map((i) => (
        <path
          key={i}
          transform={`translate(${i * 20.5} 0)`}
          d="M9 .8l2.5 5.4 5.9.7-4.4 4 1.2 5.8L9 13.8l-5.2 2.9L5 10.9.6 6.9l5.9-.7z"
        />
      ))}
    </svg>
  );
}
