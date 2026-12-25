"use client";

/**
 * Płótno sceny 3D za całą stroną, montowane raz w layoucie, więc świat trwa
 * przy przechodzeniu między podstronami.
 *
 * Włącza się tylko na urządzeniu, które ją udźwignie. Telefon, oszczędzanie
 * danych, ograniczony ruch i brak WebGL dostają te same treści z obrazami.
 * `data-stage="live"` na <html> przełącza układ w CSS.
 */

import { useEffect, useRef } from "react";

function canRun() {
  const data = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return (
    matchMedia("(min-width: 64rem)").matches &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches &&
    (navigator.hardwareConcurrency ?? 4) >= 4 &&
    !data?.saveData
  );
}

export function Stage() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    let gone = false;
    let stop: (() => void) | null = null;

    const start = () => {
      if (stop || !canRun()) return;
      import("./stage/scene")
        .then(({ mountStage }) => {
          if (gone || !canvas.current) return;
          stop = mountStage(canvas.current, () => {
            root.dataset.stage = "live";
            dispatchEvent(new Event("stage:change"));
          });
        })
        .catch(() => {});
    };
    /* Okno zwężone poniżej progu wraca do układu bez sceny. */
    const wide = matchMedia("(min-width: 64rem)");
    const onWidth = () => {
      if (wide.matches) return start();
      delete root.dataset.stage;
      dispatchEvent(new Event("stage:change"));
    };
    const onWide = () => {
      if (wide.matches && stop) {
        root.dataset.stage = "live";
        dispatchEvent(new Event("stage:change"));
      } else onWidth();
    };

    start();
    wide.addEventListener("change", onWide);
    return () => {
      gone = true;
      wide.removeEventListener("change", onWide);
      delete root.dataset.stage;
      stop?.();
    };
  }, []);

  return <canvas ref={canvas} className="stage" aria-hidden="true" />;
}
