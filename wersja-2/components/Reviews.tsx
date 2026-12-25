/**
 * Opinie z Google jak rozmowa: po lewej nadawcy, po prawej wiadomości
 * wybranego klienta. Przychodzą po kolei, ostatnia jest duża i zielona.
 *
 * Zero JS: lista to przyciski radiowe, a rozmowę pokazuje CSS (reviews.css),
 * więc działa też klawiatura (strzałki). Wszystkie opinie są w HTML-u.
 * Treść zostaje po polsku także w wersji EN.
 * Bez `aggregateRating` w JSON-LD — powód w content/reviews.ts.
 */

import Link from "next/link";
import type { CSSProperties } from "react";

import { getDictionary } from "@/content/dictionary";
import { GOOGLE_RATING, REVIEWS, type Review } from "@/content/reviews";
import { SITE } from "@/content/site";
import { publicPath, type Locale } from "@/lib/routes";

import "./reviews.css";

/** Wiadomości jednego klienta. Używane też na podstronie jego realizacji. */
export function ReviewThread({ review }: { review: Review }) {
  const last = review.messages.length - 1;
  return (
    <blockquote lang="pl" className="thread">
      {review.messages.map((message, index) => (
        <p
          key={message}
          className={index === last ? "thread__last bubble bubble--green" : "thread__message"}
          style={{ "--i": index } as CSSProperties}
        >
          {message}
        </p>
      ))}
    </blockquote>
  );
}

export function Reviews({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).reviews;
  const score = GOOGLE_RATING.score.toLocaleString(locale === "pl" ? "pl-PL" : "en-GB", {
    minimumFractionDigits: 1,
  });

  return (
    <section className="reviews-plane">
      <div className="wrap py-16 lg:py-24">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-6 lg:mb-14">
        <h2 className="text-6xl">{t.heading}</h2>
        <a
          href={SITE.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center gap-4"
        >
          <span className="font-display text-7xl leading-none font-semibold tabular">{score}</span>
          <span>
            <Stars label={`${GOOGLE_RATING.score} ${t.starsLabel}`} />
            <span className="line mt-1 inline-block">
              {GOOGLE_RATING.count} {t.count}
            </span>
          </span>
        </a>
      </div>

      <fieldset className="reviews">
        <legend className="sr-only">{t.pick}</legend>
        {REVIEWS.map((review, index) => (
          <div key={review.name} className="reviews__item">
            <label className="reviews__name">
              <input type="radio" name="opinia" defaultChecked={index === 0} className="sr-only" />
              {review.name}
            </label>
            <figure className="reviews__said">
              <ReviewThread review={review} />
              <figcaption>
                <span className="font-semibold">{review.name}</span>
                {review.study && (
                  <Link
                    href={publicPath(locale, ["realizacje", review.study])}
                    className="link hit ml-5"
                  >
                    {t.seeWork}
                  </Link>
                )}
              </figcaption>
            </figure>
          </div>
        ))}
      </fieldset>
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
