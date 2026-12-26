"use client";

/**
 * Wizytówka firmy w Mapach Google.
 *
 * Mapa Google ładuje się dopiero po kliknięciu, bo zapisuje własne cookies
 * (opis w `content/pages/privacy.ts`, sekcja 7). Do tego czasu widać rysunek
 * tych samych ulic: `public/img/mapa.svg`, zrobiony z danych OpenStreetMap.
 */

import Image from "next/image";
import { useState } from "react";

import "./company-map.css";

export type CompanyMapCopy = {
  heading: string;
  show: string;
  note: string;
  open: string;
  frameTitle: string;
};

export function CompanyMap({ copy, embedUrl, mapsUrl }: { copy: CompanyMapCopy; embedUrl: string; mapsUrl: string }) {
  const [live, setLive] = useState(false);

  return (
    <section className="wrap pb-24 lg:pb-40">
      <div className="flex flex-wrap items-baseline justify-between gap-x-10 gap-y-3">
        <h2 className="text-5xl">{copy.heading}</h2>
        <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="link hit">
          {copy.open}
        </a>
      </div>

      <div className="map glass-pane mt-8">
        <div className="map__view">
          {live ? (
            <iframe src={embedUrl} title={copy.frameTitle} allowFullScreen />
          ) : (
            <>
              {/* Zwykły plik SVG, nie ma czego optymalizować. */}
              <Image src="/img/mapa.svg" alt="" fill unoptimized className="map__streets" />
              <span className="map__pin" aria-hidden="true">
                <Image src="/brand/projstog-icon.svg" alt="" width={224} height={124} />
              </span>
              <div className="map__ask">
                <button type="button" className="btn fill" onClick={() => setLive(true)}>
                  {copy.show}
                </button>
                <p>{copy.note}</p>
              </div>
              <a
                href="https://www.openstreetmap.org/copyright"
                target="_blank"
                rel="noopener noreferrer"
                className="map__credit"
              >
                © OpenStreetMap
              </a>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
