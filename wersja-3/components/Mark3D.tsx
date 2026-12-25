"use client";

/**
 * Znak 3D w nagłówku. W HTML-u jest zwykły obraz; bryła wchodzi na jego
 * miejsce dopiero na urządzeniu, które ją udźwignie. Telefon, oszczędzanie
 * danych, ograniczony ruch i brak WebGL zostają przy obrazie.
 * Kliknięcie w znak buduje go od nowa.
 */

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

function canRun() {
  const data = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return (
    matchMedia("(min-width: 64rem)").matches &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches &&
    (navigator.hardwareConcurrency ?? 4) >= 4 &&
    !data?.saveData
  );
}

export function Mark3D({ replayLabel }: { replayLabel: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<{ replay: () => void; dispose: () => void } | null>(null);
  const [state, setState] = useState<"poster" | "loading" | "live">("poster");

  useEffect(() => {
    if (!canRun()) return;
    let gone = false;
    /* Pusta scena zamiast obrazu, żeby znak nie zniknął i nie pojawił się znowu. */
    const start = requestAnimationFrame(() => setState("loading"));
    import("./mark-scene")
      .then(({ mountMark }) => {
        if (gone || !canvas.current) return;
        scene.current = mountMark(canvas.current, () => setState("live"));
      })
      .catch(() => setState("poster"));
    return () => {
      gone = true;
      cancelAnimationFrame(start);
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  return (
    <div className="mark" data-state={state}>
      <Image
        src="/img/znak-3d.webp"
        alt=""
        width={1400}
        height={1000}
        sizes="(min-width: 64rem) 56vw, 100vw"
        className="mark__poster"
        loading="eager"
      />
      <canvas ref={canvas} className="mark__canvas" aria-hidden="true" />
      {state === "live" && (
        <button
          type="button"
          className="mark__replay"
          aria-label={replayLabel}
          onClick={() => scene.current?.replay()}
        />
      )}
    </div>
  );
}
