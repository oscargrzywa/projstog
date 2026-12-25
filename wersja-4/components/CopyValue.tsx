"use client";

/**
 * Kopiowanie danych do schowka. Same dane są w HTML-u z serwera obok przycisku.
 * Potwierdzenie słyszy też czytnik ekranu (`role="status"`), a nazwa przycisku
 * zostaje stała („Kopiuj NIP").
 */

import { useEffect, useRef, useState } from "react";

export function CopyValue({
  value,
  label,
  copyLabel,
  copiedLabel,
  className,
}: {
  value: string;
  /** Co się kopiuje, do nazwy dla czytnika ekranu. Bez tego wystarcza `copyLabel`. */
  label?: string;
  copyLabel: string;
  copiedLabel: string;
  className: string;
}) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      /* Brak uprawnień do schowka: dane i tak są na stronie do zaznaczenia. */
      return;
    }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <>
      <button type="button" onClick={copy} aria-label={label ? `${copyLabel} ${label}` : undefined} className={className}>
        <span className="swap" data-copied={copied || undefined}>
          <span>{copyLabel}</span>
          <span aria-hidden="true">{copiedLabel}</span>
        </span>
      </button>
      <span role="status" className="sr-only">
        {copied ? [label, copiedLabel].filter(Boolean).join(": ") : ""}
      </span>
    </>
  );
}
