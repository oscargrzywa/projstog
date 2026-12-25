/**
 * Treści interfejsu w obu językach.
 *
 * Teksty merytoryczne (opisy usług, realizacje, wpisy) mieszkają w osobnych
 * plikach — tutaj trzymamy wyłącznie warstwę interfejsu i krótkie teksty
 * strony głównej.
 *
 * ⚠ Zwięźle (decyzja właściciela 2026-12-19): jedno zdanie na sekcję,
 * bez nazw miast w treści — Rzeszów zostaje w tytułach SEO i danych firmy.
 *
 * Obie gałęzie muszą mieć identyczny kształt — pilnuje tego typ `Dictionary`.
 */

import type { Locale } from "@/lib/routes";

const pl = {
  a11y: {
    skipToContent: "Przejdź do treści",
    mainNav: "Nawigacja główna",
    footerNav: "Nawigacja w stopce",
    openMenu: "Otwórz menu",
    closeMenu: "Zamknij menu",
    switchLanguage: "Zmień język na angielski",
  },

  nav: {
    offer: "Oferta",
    work: "Realizacje",
    blog: "Blog",
    contact: "Kontakt",
    cta: "Zapytaj o wycenę",
  },

  home: {
    h1: "Strony internetowe, które zarabiają.",
    lead:
      "Strona, sklep albo automatyzacja dla Twojej firmy. Zakres, termin i cenę znasz, zanim zaczniemy.",
    orCall: "Wolisz rozmowę? Zadzwoń",

    services: { heading: "Oferta", all: "Cała oferta", blocks: "Złóż swoją stronę", build: "Złóż zapytanie", replay: "Zbuduj znak od nowa", open: "Zobacz realizację" },
    work: { heading: "Strony klientów", all: "Wszystkie realizacje" },
    blog: { heading: "Z bloga", all: "Wszystkie wpisy" },
  },

  reviews: {
    heading: "Co mówią klienci",
    count: "opinii w Google",
    pick: "Wybierz, czyją opinię pokazać",
    seeWork: "Zobacz tę stronę",
    starsLabel: "gwiazdek na 5",
  },

  /* Pas kontaktowy na dole każdej strony (components/CtaBand). */
  cta: {
    heading: "Porozmawiajmy o Twojej stronie",
    lead:
      "Pierwsza rozmowa jest bezpłatna. Na wiadomość dostajesz odpowiedź w ciągu jednego dnia roboczego.",
    button: "Zapytaj o wycenę",
  },

  footer: {
    tagline: "Strony, sklepy i automatyzacje dla firm z całej Polski.",
    columnOffer: "Oferta",
    columnCompany: "Firma",
    columnContact: "Kontakt",
    privacy: "Polityka prywatności",
    cookies: "Ustawienia cookies",
    rights: "Wszelkie prawa zastrzeżone.",
  },

  common: {
    readMore: "Czytaj dalej",
    backToHome: "Wróć na stronę główną",
    phone: "Telefon",
    email: "E-mail",
  },
};

/* Bez `as const` — inaczej typ opisywałby konkretne polskie napisy
   i wersja angielska nie dałaby się do niego przypisać. */
export type Dictionary = typeof pl;

const en: Dictionary = {
  a11y: {
    skipToContent: "Skip to content",
    mainNav: "Main navigation",
    footerNav: "Footer navigation",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    switchLanguage: "Switch language to Polish",
  },

  nav: {
    offer: "Services",
    work: "Work",
    blog: "Blog",
    contact: "Contact",
    cta: "Ask for a quote",
  },

  home: {
    h1: "Websites that earn their keep.",
    lead:
      "A website, a store or an automation for your business. You know the scope, deadline and price before we start.",
    orCall: "Prefer to talk? Call",

    services: { heading: "Services", all: "All services", blocks: "Build your website", build: "Build your enquiry", replay: "Rebuild the logo", open: "See the project" },
    work: { heading: "Client websites", all: "All work" },
    blog: { heading: "From the blog", all: "All posts" },
  },

  reviews: {
    heading: "What clients say",
    count: "Google reviews",
    pick: "Choose whose review to show",
    seeWork: "See this website",
    starsLabel: "stars out of 5",
  },

  cta: {
    heading: "Let's talk about your website",
    lead:
      "The first call is free. Messages are answered within one working day.",
    button: "Ask for a quote",
  },

  footer: {
    tagline: "Websites, stores and automation for businesses across Poland.",
    columnOffer: "Services",
    columnCompany: "Company",
    columnContact: "Contact",
    privacy: "Privacy policy",
    cookies: "Cookie settings",
    rights: "All rights reserved.",
  },

  common: {
    readMore: "Read more",
    backToHome: "Back to home",
    phone: "Phone",
    email: "Email",
  },
};

const DICTIONARIES: Record<Locale, Dictionary> = { pl, en };

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale];
}
