/** Opinie z Google. Treść 1:1, w kolejności napisanej przez klienta. */

import Link from "next/link";

import { Voices } from "@/components/Voices";
import { PAGE_LIGHT } from "@/content/scene-colors";
import { getDictionary } from "@/content/dictionary";
import { GOOGLE_RATING, REVIEWS, type Review } from "@/content/reviews";
import { SITE } from "@/content/site";
import { publicPath, type Locale } from "@/lib/routes";
import { tidy } from "@/lib/typography";

import "./voices.css";

export function Bubble({ review, seeWork }: { review: Review; seeWork?: { label: string; href: string } }) {
  return (
    <figure className="voice">
      <blockquote lang="pl" className="voice__bubble">
        <p>{tidy(review.messages.join(" "))}</p>
      </blockquote>
      <figcaption className="voice__name">
        {review.name}
        {seeWork && (
          <Link href={seeWork.href} className="link hit ml-5 whitespace-nowrap max-sm:ml-0 max-sm:block max-sm:w-fit">
            {seeWork.label}
          </Link>
        )}
      </figcaption>
    </figure>
  );
}

export function Reviews({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).reviews;
  const score = GOOGLE_RATING.score.toLocaleString(locale === "pl" ? "pl-PL" : "en-GB", { minimumFractionDigits: 1 });

  return (
    <section data-light={PAGE_LIGHT.river} className="overflow-clip py-20 lg:py-32">
      <div className="wrap mb-10 flex flex-wrap items-end justify-between gap-x-12 gap-y-8 lg:mb-16">
        <h2 className="text-7xl">{t.heading}</h2>
        <a href={SITE.mapsUrl} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-5">
          <span className="font-display text-7xl leading-none font-medium tracking-[-0.045em]">{score}</span>
          <span className="grid gap-1.5">
            <svg viewBox="0 0 100 18" role="img" aria-label={`${GOOGLE_RATING.score} ${t.starsLabel}`} className="stars">
              {[0, 1, 2, 3, 4].map((i) => (
                <path
                  key={i}
                  transform={`translate(${i * 20.5} 0)`}
                  d="M9 .8l2.5 5.4 5.9.7-4.4 4 1.2 5.8L9 13.8l-5.2 2.9L5 10.9.6 6.9l5.9-.7z"
                />
              ))}
            </svg>
            <span className="line">
              {GOOGLE_RATING.count} {t.count}
            </span>
          </span>
        </a>
      </div>
      <Voices
        labels={{ list: t.heading, previous: t.previous, next: t.next }}
      >
        {REVIEWS.map((review) => (
          <li key={review.name}>
            <Bubble
              review={review}
              seeWork={
                review.study ? { label: t.seeWork, href: publicPath(locale, ["realizacje", review.study]) } : undefined
              }
            />
          </li>
        ))}
      </Voices>
    </section>
  );
}
