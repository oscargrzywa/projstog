/** Przykład działania usługi. Treść w `content/demos.ts`, wygląd w service-demo.css. */

import Image from "next/image";
import Link from "next/link";

import { BookingDemo } from "@/components/BookingDemo";
import { DemoPlayer } from "@/components/DemoPlayer";
import { DEMOS, REPLAY, type Demo } from "@/content/demos";
import { getCaseStudy } from "@/lib/cms";
import { publicPath, type Locale } from "@/lib/routes";
import { tidy } from "@/lib/typography";

import "./service-demo.css";

function Scene({ demo }: { demo: Exclude<Demo, { kind: "work" | "booking" }> }) {
  switch (demo.kind) {
    case "flow":
      return (
        <ol className="flow">
          {demo.steps.map((step) => (
            <li key={step.title}>
              <strong>{tidy(step.title)}</strong>
              <span>{tidy(step.text)}</span>
            </li>
          ))}
        </ol>
      );
    case "chat":
      return (
        <ul className="chat">
          {demo.lines.map((line) => (
            <li key={line.text} data-from={line.from} className="glass-chip">
              <span className="chat__text">{tidy(line.text)}</span>
              {line.from === "firm" && (
                <span className="chat__dots" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
              )}
            </li>
          ))}
        </ul>
      );
    case "board":
      return (
        <div className="board">
          {demo.columns.map((column) => (
            <div key={column.title}>
              <strong>{column.title}</strong>
              <ul>
                {column.cards.map((card) => (
                  <li key={card} className="glass-chip">{tidy(card)}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      );
    case "search":
      return (
        <div className="search">
          <p className="search__query glass-well">
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M13.5 13.5L18 18M15 8.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0z" />
            </svg>
            <span>{demo.query}</span>
          </p>
          <div className="search__hit">
            <strong>{tidy(demo.name)}</strong>
            <span>{tidy(demo.text)}</span>
            <ul>
              {demo.actions.map((action) => (
                <li key={action}>{action}</li>
              ))}
            </ul>
          </div>
        </div>
      );
    case "plan":
      return (
        <dl className="rows">
          {demo.days.map(({ day, text }) => (
            <div key={day}>
              <dt>{day}</dt>
              <dd>{tidy(text)}</dd>
            </div>
          ))}
        </dl>
      );
    case "checks":
      return (
        <dl className="rows rows--done">
          {demo.rows.map(({ label, state }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M3 8.5l3.2 3.2L13 4.8" />
                </svg>
                {state}
              </dd>
            </div>
          ))}
        </dl>
      );
    case "rewrite":
      return (
        <dl className="rewrite">
          <div>
            <dt>{demo.beforeLabel}</dt>
            <dd>
              <s>{tidy(demo.before)}</s>
            </dd>
          </div>
          <div>
            <dt>{demo.afterLabel}</dt>
            <dd>
              {tidy(demo.after)
                .split(" ")
                .map((word, i) => (
                  <span key={i}>
                    <span className="rewrite__word">{word}</span>{" "}
                  </span>
                ))}
            </dd>
          </div>
        </dl>
      );
  }
}

export async function ServiceDemo({ locale, service }: { locale: Locale; service: string }) {
  const demo = DEMOS[locale][service];
  if (!demo) return null;

  if (demo.kind === "work") {
    const study = await getCaseStudy(locale, demo.study);
    if (!study?.cover) return null;
    return (
      <DemoPlayer
        kind="work"
        className="demo demo--work"
        replay={REPLAY[locale]}
        caption={
          <Link href={publicPath(locale, ["realizacje", study.slug])} className="group">
            {demo.caption}: <span className="line">{study.name}</span>
          </Link>
        }
      >
        <div className="demo__shot glass-pane">
          <Image
            src={study.cover.src}
            alt={study.cover.alt}
            width={study.cover.width}
            height={study.cover.height}
            sizes="(min-width: 64rem) 50vw, 92vw"
          />
          <span className="demo__scan" aria-hidden="true" />
        </div>
      </DemoPlayer>
    );
  }
  /* Rezerwację klika się samemu, więc nic się w niej nie odgrywa. */
  if (demo.kind === "booking") {
    return (
      <figure className="demo glass">
        <figcaption>{demo.caption}</figcaption>
        <BookingDemo demo={demo} />
      </figure>
    );
  }
  return (
    <DemoPlayer kind={demo.kind} className="demo glass" replay={REPLAY[locale]} caption={demo.caption}>
      <Scene demo={demo} />
    </DemoPlayer>
  );
}
