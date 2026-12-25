"use client";

/**
 * Przycisk „Kopiuj" przy NIP / REGON — mała wyspa kliencka.
 *
 * Sama wartość jest w HTML-u z serwera (obok przycisku), tu jest tylko
 * schowek. Potwierdzenie trafia do czytnika ekranu przez osobny region
 * `role="status"` — etykieta przycisku zostaje stała („Kopiuj NIP").
 */

import { useEffect, useRef, useState } from "react";

export function CopyValue({
  value,
  label,
  copyLabel,
  copiedLabel,
}: {
  value: string;
  /** Nazwa wartości do etykiety dostępności, np. „NIP". */
  label: string;
  copyLabel: string;
  copiedLabel: string;
}) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      /* Brak uprawnień do schowka — wartość i tak jest na stronie do zaznaczenia. */
      return;
    }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <>
      <button
        type="button"
        onClick={copy}
        aria-label={`${copyLabel} ${label}`}
        data-copied={copied ? "" : undefined}
        className="hit text-sm text-lichen underline underline-offset-4 transition-colors hover:text-bone"
      >
        <span aria-hidden="true">{copied ? copiedLabel : copyLabel}</span>
      </button>
      <span role="status" className="sr-only">
        {copied ? `${label}: ${copiedLabel}` : ""}
      </span>
    </>
  );
}
