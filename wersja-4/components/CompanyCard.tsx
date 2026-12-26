/**
 * Dane do faktury — identyczne z CEIDG i JSON-LD (NAP).
 *
 * Karta jest z tego samego czarnego szkła co nawiasy w znaku i stoi
 * w perspektywie jak ekrany realizacji. Po najechaniu ustawia się prosto,
 * żeby numer wygodnie przeczytać albo skopiować (company-card.css).
 */

import Image from "next/image";

import "./company-card.css";

import { CopyValue } from "./CopyValue";
import { CEIDG_URL, CONTACT_PAGE } from "@/content/pages/contact";
import { SITE } from "@/content/site";
import type { Locale } from "@/lib/routes";
import { tidy } from "@/lib/typography";

export function CompanyCard({ locale }: { locale: Locale }) {
  const copy = CONTACT_PAGE[locale];
  const everything = [
    SITE.legalName,
    SITE.address.street,
    `${SITE.address.postalCode} ${SITE.address.city}`,
    `NIP ${SITE.nip}`,
    `REGON ${SITE.regon}`,
  ].join("\n");
  const numbers = [
    { label: copy.companyLabels.nip, value: SITE.nip, groups: [3, 6, 8] },
    { label: copy.companyLabels.regon, value: SITE.regon, groups: [3, 6] },
  ];

  return (
    <section className="company wrap pt-16 pb-24 lg:pt-28 lg:pb-40">
      <div>
        <h2 className="text-6xl">{copy.companyHeading}</h2>
        <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-5">
          <CopyValue
            value={everything}
            copyLabel={copy.copyAllLabel}
            copiedLabel={copy.copiedLabel}
            className="btn fill"
          />
          <a href={CEIDG_URL} target="_blank" rel="noopener noreferrer" className="link hit">
            {copy.companyLink}
          </a>
        </div>
      </div>

      <div className="company__stage">
        <div className="company-card">
          <div className="company-card__face">
            <Image
              src="/brand/projstog-icon.svg"
              alt=""
              width={224}
              height={124}
              className="company-card__mark"
            />

            <dl>
              <div className="company-card__who">
                <dt className="sr-only">{copy.companyLabels.name}</dt>
                <dd className="company-card__name">{SITE.legalName}</dd>
                <dt className="sr-only">{copy.companyLabels.address}</dt>
                <dd className="company-card__address">
                  {tidy(SITE.address.street)}
                  <br />
                  {SITE.address.postalCode} {SITE.address.city}
                </dd>
              </div>

              {numbers.map((item) => (
                <div key={item.label} className="company-card__number">
                  <dt>{item.label}</dt>
                  <dd>
                    {/* Odstępy robi margines, a grupy stoją w linii, więc
                        zaznaczony numer kopiuje się jednym ciągiem. */}
                    <span className="company-card__digits tabular">
                      {[0, ...item.groups].map((from, i) => (
                        <span key={from}>{item.value.slice(from, item.groups[i])}</span>
                      ))}
                    </span>
                    <CopyValue
                      icon
                      value={item.value}
                      label={item.label}
                      copyLabel={copy.copyLabel}
                      copiedLabel={copy.copiedLabel}
                      className="company-card__copy glass-chip fill"
                    />
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
