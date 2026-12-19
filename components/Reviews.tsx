/**
 * Opinie z Google jak skrzynka wiadomości: po lewej nadawcy, po prawej
 * wielki zielony dymek z tym, co napisał wybrany klient.
 *
 * Zero JS: lista to przyciski radiowe, a dymek pokazuje CSS (reviews.css),
 * więc działa też klawiatura (strzałki). Wszystkie opinie są w HTML-u.
 * Treść zostaje po polsku także w wersji EN.
 * Bez `aggregateRating` w JSON-LD — powód w content/reviews.ts.
 */

import Link from "next/link";

import { getDictionary } from "@/content/dictionary";
import { GOOGLE_RATING, REVIEWS, type Review } from "@/content/reviews";
import { SITE } from "@/content/site";
import { publicPath, type Locale } from "@/lib/routes";

import "./reviews.css";

/** Krótka opinia mówi głośno, długa spokojniej — dymki mają podobną wagę. */
function voice(text: string) {
  if (text.length < 100) return "font-display text-6xl leading-[1.08] font-semibold [word-spacing:0.14em] lg:text-7xl";
  if (text.length < 210) return "text-4xl leading-tight font-medium";
  return "text-xl leading-snug font-medium sm:text-2xl lg:text-3xl lg:leading-snug";
}

export function ReviewBubble({ review }: { review: Review }) {
  return (
    <figure>
      <blockquote lang="pl" className="bubble bubble--green px-7 py-6 text-2xl leading-snug font-medium">
        {review.text}
      </blockquote>
      <figcaption className="font-semibold">{review.name}</figcaption>
    </figure>
  );
}

export function Reviews({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).reviews;
  const score = GOOGLE_RATING.score.toLocaleString(locale === "pl" ? "pl-PL" : "en-GB", {
    minimumFractionDigits: 1,
  });

  return (
    <section className="mx-auto max-w-6xl px-5 py-14 lg:py-20">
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
              <blockquote lang="pl" className={`bubble bubble--green ${voice(review.text)}`}>
                {review.text}
              </blockquote>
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
