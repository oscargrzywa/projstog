/** Przykład działania usługi. Treść w `content/demos.ts`, wygląd w service-demo.css. */

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { BookingDemo } from "@/components/BookingDemo";
import { DemoPlayer } from "@/components/DemoPlayer";
import { DEMOS, REPLAY, type Demo, type Sign } from "@/content/demos";
import { getCaseStudy } from "@/lib/cms";
import { publicPath, type Locale } from "@/lib/routes";
import { tidy } from "@/lib/typography";

import "./service-demo.css";

const MONTH = Array.from({ length: 30 }, (_, i) => i + 1);

/** Zdjęcie na stronie w telefonie: dom i brama, która się odsuwa. */
function Gate() {
  return (
    <svg className="gate" viewBox="0 0 240 150">
      <path fill="#a9d6c1" d="M0 0h240v150H0z" />
      <circle cx="196" cy="36" r="13" fill="#f6fbf9" />
      <path fill="#5fa386" d="M0 104c40-22 76-20 120-8s84 2 120-14v68H0z" />
      <path fill="#0f3b2a" d="M34 112V60l44-30 44 30v52z" />
      <path fill="#34e12e" d="M52 70h16v18H52zM88 70h16v18H88z" />
      <path fill="#d7ebe2" d="M0 118h240v32H0z" />
      <g className="gate__wing">
        <path fill="#05090b" d="M92 72h136v5H92zM92 114h136v5H92z" />
        {Array.from({ length: 14 }, (_, i) => (
          <path key={i} fill="#05090b" d={`M${94 + i * 10} 76h5v40h-5z`} />
        ))}
      </g>
      <path fill="#0a1512" d="M82 64h11v60H82zM227 64h11v60h-11z" />
    </svg>
  );
}

/** Rysunki kroków: mały wycinek tego, co wtedy powstaje. Zieleń to nowa rzecz. */
function StepSign({ sign }: { sign: Sign }) {
  const art: Record<Sign, ReactNode> = {
    form: (
      <>
        <path d="M4 5h40M4 16h40" />
        <path data-new="" d="M4 25h22v9H4z" />
      </>
    ),
    sheet: (
      <>
        <path d="M4 4h48v30H4zM4 14h48M4 24h48M20 4v30M36 4v30" />
        <path data-new="" d="M4 14h48v10H4z" />
      </>
    ),
    calendar: (
      <>
        <path d="M6 6h44v28H6zM6 14h44M16 2v7M40 2v7" />
        <path data-new="" d="M31 20h10v9H31z" />
      </>
    ),
    message: (
      <>
        <path d="M6 34V10a6 6 0 0 1 6-6h32a6 6 0 0 1 6 6v10a6 6 0 0 1-6 6H18z" />
        <path data-new="" d="M16 13h4v4h-4zM26 13h4v4h-4zM36 13h4v4h-4z" />
      </>
    ),
    pay: (
      <>
        <path d="M4 5h48v28H4zM4 13h48" />
        <path data-new="" d="M36 22h10v5H36z" />
      </>
    ),
    mail: (
      <>
        <path d="M4 5h48v28H4zM4 6l24 16L52 6" />
        <path data-new="" d="M46 0h10v10H46z" />
      </>
    ),
    box: (
      <>
        <path d="M8 11l20-8 20 8v17l-20 8-20-8zM8 11l20 8 20-8M28 19v17" />
        <path data-new="" d="M14 25l8 3v4l-8-3z" />
      </>
    ),
  };
  return (
    <svg className="sign" viewBox="0 0 56 38" aria-hidden="true">
      {art[sign]}
    </svg>
  );
}

function Scene({ demo }: { demo: Exclude<Demo, { kind: "work" | "booking" }> }) {
  switch (demo.kind) {
    case "site":
      return (
        <div className="site">
          <ol className="site__steps">
            {demo.steps.map((step) => (
              <li key={step.title}>
                <strong>{tidy(step.title)}</strong>
                <span>{tidy(step.text)}</span>
              </li>
            ))}
          </ol>
          <div className="phone" aria-hidden="true">
            <div className="phone__screen">
              <div className="page">
                <p className="page__brand">{demo.page.brand}</p>
                <Gate />
                <p className="page__title">{tidy(demo.page.title)}</p>
                <p>{tidy(demo.page.text)}</p>
                <ul>
                  {demo.page.scope.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <Gate />
                <p className="page__brand">{demo.page.reviews}</p>
                <div className="page__quote" />
                <div className="page__quote" />
              </div>
              <span className="phone__call">{demo.page.call}</span>
              <div className="phone__dial">
                <svg viewBox="0 0 24 24">
                  <path d="M6.5 3.5l3 .5 1.2 4-2 1.6a12 12 0 0 0 5.700 5.700l1.600-2 4 1.200.5 3a2 2 0 0 1-2 2.300A15.500 15.500 0 0 1 4.200 5.500a2 2 0 0 1 2.300-2z" />
                </svg>
                <i />
                <i />
                <strong>{demo.page.brand}</strong>
                <span>{demo.page.dial}</span>
              </div>
            </div>
          </div>
        </div>
      );
    case "flow":
      return (
        <div className="flow" data-steps={demo.steps.length}>
          <svg className="flow__wire" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path d={demo.steps.length > 3 ? "M25 25H75V50H25V75H75" : "M25 25H75V50H50V75"} />
          </svg>
          <ol>
            {demo.steps.map((step) => (
              <li key={step.title}>
                <StepSign sign={step.sign} />
                <strong>{tidy(step.title)}</strong>
                <span>{tidy(step.text)}</span>
              </li>
            ))}
          </ol>
        </div>
      );
    case "chat":
      return (
        <>
          {demo.clock && (
            <div className="clock">
              <strong className="tabular">{demo.clock.time}</strong>
              <p>
                {demo.clock.day}
                <br />
                {tidy(demo.clock.note)}
              </p>
            </div>
          )}
          <ul className="chat">
            {demo.lines.map((line) => (
              <li key={line.text} data-from={line.from}>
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
        </>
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
        <div className="search" data-map={demo.map}>
          {demo.map && (
            <>
              <div className="search__map" aria-hidden="true">
                <Image src="/img/mapa.svg" alt="" fill unoptimized />
                <i />
                <i />
                <i />
                <b />
              </div>
              <a
                href="https://www.openstreetmap.org/copyright"
                target="_blank"
                rel="noopener noreferrer"
                className="search__credit"
              >
                © OpenStreetMap
              </a>
            </>
          )}
          <p className="search__query">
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
        <ul className="care">
          {demo.rows.map(({ label, state, days }) => (
            <li key={label}>
              <strong>{label}</strong>
              <span className="care__state">
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M3 8.5l3.2 3.2L13 4.8" />
                </svg>
                {state}
              </span>
              <span className="care__days" aria-hidden="true">
                {MONTH.map((day) => (
                  <i key={day} data-on={days.includes(day) || undefined} />
                ))}
              </span>
            </li>
          ))}
        </ul>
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
        <div className="demo__stage">
          <div className="demo__shot glass-pane">
            <Image
              src={study.cover.src}
              alt={study.cover.alt}
              width={study.cover.width}
              height={study.cover.height}
              sizes="(min-width: 36rem) 32rem, 92vw"
            />
          </div>
        </div>
      </DemoPlayer>
    );
  }
  /* Rezerwację klika się samemu, więc nic się w niej nie odgrywa. */
  if (demo.kind === "booking") {
    return (
      <figure className="demo">
        <div className="demo__scene glass">
          <BookingDemo demo={demo} />
        </div>
        <figcaption>{demo.caption}</figcaption>
      </figure>
    );
  }
  return (
    <DemoPlayer kind={demo.kind} className="demo" replay={REPLAY[locale]} caption={demo.caption}>
      <div className={`demo__scene ${demo.kind === "search" && demo.map ? "glass-pane" : "glass"}`} data-scene={demo.kind}>
        <Scene demo={demo} />
      </div>
    </DemoPlayer>
  );
}
