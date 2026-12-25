"use client";

/**
 * Zgoda na cookies + Google Analytics 4.
 *
 * GA4 ładuje się WYŁĄCZNIE po „Tak" i tylko gdy jest ustawione
 * NEXT_PUBLIC_GA_ID. Zmienna jest wpisywana w kod przy buildzie, więc po jej
 * zmianie na Vercelu potrzebny jest nowy deploy. Bez niej nie ma ani banera,
 * ani przycisku w stopce.
 *
 * Obie odpowiedzi wyglądają tak samo (zgoda musi być równorzędna). Decyzję
 * zmienia `CookieSettings` w stopce; wycofanie zgody wyłącza GA i kasuje
 * jego cookies `_ga*`.
 *
 * ⚠ Lista cookies w `content/pages/privacy.ts` (sekcja 7) musi zgadzać się
 * z tym, co ten plik ładuje.
 */

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const KEY = "projstog-cookie-consent";
const OPEN_EVENT = "cookie-settings";
const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

type Choice = "granted" | "denied";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

/** `window['ga-disable-G-XXX'] = true` wyłącza wysyłkę danych do GA. */
function setGaDisabled(disabled: boolean) {
  (window as unknown as Record<string, unknown>)[`ga-disable-${GA_ID}`] = disabled;
}

function startGa() {
  if (!GA_ID) return;
  setGaDisabled(false);
  if (window.gtag) {
    window.gtag("consent", "update", { analytics_storage: "granted" });
    return;
  }
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  /* Zgoda dotyczy wyłącznie statystyk — sygnały reklamowe zostają wyłączone. */
  window.gtag("consent", "default", {
    analytics_storage: "granted",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
  window.gtag("js", new Date());
  window.gtag("config", GA_ID, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(s);
}

/** Wycofanie zgody: GA przestaje wysyłać dane, a jego cookies znikają. */
function stopGa() {
  if (!GA_ID) return;
  setGaDisabled(true);
  window.gtag?.("consent", "update", { analytics_storage: "denied" });
  /* GA zapisuje cookies na domenie nadrzędnej (.projstog.pl). */
  const host = location.hostname;
  const domains = ["", host, `.${host.replace(/^www\./, "")}`];
  document.cookie
    .split(";")
    .map((c) => c.split("=")[0].trim())
    .filter((name) => name === "_ga" || name.startsWith("_ga_"))
    .forEach((name) => {
      for (const d of domains) {
        document.cookie = `${name}=; Max-Age=0; path=/${d ? `; domain=${d}` : ""}`;
      }
    });
}

/* Decyzja z localStorage jako zewnętrzny stan. Na serwerze „unknown",
   żeby baner nie mignął przed odczytem. */
const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
};
const readChoice = () => localStorage.getItem(KEY) ?? "none";
const serverChoice = () => "unknown";

export function CookieConsent({ locale }: { locale: "pl" | "en" }) {
  const choice = useSyncExternalStore(subscribe, readChoice, serverChoice);
  const [editing, setEditing] = useState(false);
  const first = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (choice === "granted") startGa();
    else if (choice === "denied") stopGa();
  }, [choice]);

  useEffect(() => {
    const reopen = () => setEditing(true);
    window.addEventListener(OPEN_EVENT, reopen);
    return () => window.removeEventListener(OPEN_EVENT, reopen);
  }, []);

  /* Otwarte z przycisku w stopce — fokus od razu na odpowiedziach. */
  useEffect(() => {
    if (editing) first.current?.focus();
  }, [editing]);

  if (!GA_ID || !(editing || choice === "none")) return null;

  const pl = locale === "pl";
  const choose = (c: Choice) => {
    localStorage.setItem(KEY, c);
    listeners.forEach((l) => l());
    setEditing(false);
  };
  const policy = pl ? "/polityka-prywatnosci" : "/en/privacy-policy";
  const button = "btn btn--sm btn--ink-line fill flex-1";

  return (
    /* `.bubble` ustawia position: relative, więc fixed trzyma zewnętrzny div. */
    <div
      role="dialog"
      aria-label={pl ? "Zgoda na cookies" : "Cookie consent"}
      className="fixed bottom-3 left-3 right-3 z-[70] max-w-md sm:right-auto"
    >
      <div className="bubble bubble--pop p-5 sm:p-6">
        <p className="text-sm leading-relaxed">
          {pl
            ? "Włączyć statystyki Google Analytics? Ich cookies liczą tylko, które strony są czytane. Bez Twojej zgody nic się nie uruchomi. "
            : "Turn on Google Analytics statistics? Its cookies only count which pages are read. Nothing runs without your consent. "}
          <a href={policy} className="underline underline-offset-2">
            {pl ? "Szczegóły" : "Details"}
          </a>
        </p>
        <div className="mt-4 flex gap-3">
          <button ref={first} type="button" onClick={() => choose("denied")} className={button}>
            {pl ? "Nie, dziękuję" : "No, thanks"}
          </button>
          <button type="button" onClick={() => choose("granted")} className={button}>
            {pl ? "Tak, włącz" : "Yes, turn on"}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Przycisk w stopce: ponownie otwiera baner, żeby zmienić decyzję. */
export function CookieSettings({ label, className }: { label: string; className?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}
      className={className}
    >
      {label}
    </button>
  );
}
