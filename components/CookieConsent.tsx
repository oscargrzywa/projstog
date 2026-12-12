"use client";

/**
 * Baner zgody na cookies + Google Analytics 4.
 *
 * GA4 ładuje się WYŁĄCZNIE po kliknięciu „Akceptuję" i tylko gdy jest
 * ustawione NEXT_PUBLIC_GA_ID. Wybór zapisuje się w localStorage.
 * „Odrzucam" i „Akceptuję" są równorzędne wizualnie (wymóg zgody).
 * Przycisk w stopce (`data-cookie-settings`) pozwala zmienić decyzję.
 */

import { useEffect, useState } from "react";

const KEY = "projstog-cookie-consent";
const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

type Choice = "granted" | "denied";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

function loadGa() {
  if (!GA_ID || window.gtag) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(s);
  window.gtag("js", new Date());
  window.gtag("config", GA_ID, { anonymize_ip: true });
}

export function CookieConsent({ locale }: { locale: "pl" | "en" }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!GA_ID) return;
    const saved = localStorage.getItem(KEY) as Choice | null;
    if (saved === "granted") loadGa();
    if (!saved) setOpen(true);
    const reopen = () => setOpen(true);
    window.addEventListener("cookie-settings", reopen);
    return () => window.removeEventListener("cookie-settings", reopen);
  }, []);

  if (!GA_ID || !open) return null;

  const pl = locale === "pl";
  const choose = (c: Choice) => {
    localStorage.setItem(KEY, c);
    if (c === "granted") loadGa();
    setOpen(false);
  };
  const policy = pl ? "/polityka-prywatnosci" : "/en/privacy-policy";

  return (
    <div
      role="dialog"
      aria-label={pl ? "Zgoda na cookies" : "Cookie consent"}
      className="fixed inset-x-3 bottom-3 z-[70] mx-auto max-w-xl rounded-[16px] border border-hairline bg-basalt p-5 shadow-2xl sm:inset-x-auto sm:right-4"
    >
      <p className="text-sm text-bone">
        {pl
          ? "Używam cookies analitycznych Google Analytics, żeby wiedzieć, które strony są czytane. Uruchomię je tylko za Twoją zgodą. "
          : "I use Google Analytics cookies to see which pages are read. They run only with your consent. "}
        <a href={policy} className="underline">
          {pl ? "Polityka prywatności" : "Privacy policy"}
        </a>
      </p>
      <div className="mt-4 flex gap-3">
        <button
          type="button"
          onClick={() => choose("denied")}
          className="flex-1 rounded-[10px] border border-hairline px-4 py-2 text-sm text-bone"
        >
          {pl ? "Odrzucam" : "Decline"}
        </button>
        <button
          type="button"
          onClick={() => choose("granted")}
          className="flex-1 rounded-[10px] border border-hairline px-4 py-2 text-sm text-bone"
        >
          {pl ? "Akceptuję" : "Accept"}
        </button>
      </div>
    </div>
  );
}
