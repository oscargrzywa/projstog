/**
 * Teksty podstron OFERTY — `/oferta` i `/oferta/[kategoria]`.
 *
 * Merytoryka usług (nazwy, opisy, punkty zakresu) mieszka w `content/services.ts`
 * i trafia tutaj przez `lib/cms`. Ten plik trzyma WYŁĄCZNIE warstwę redakcyjną
 * samych widoków.
 *
 * ⚠ Nigdzie nie podajemy kwot. Cennik nie jest ustalony, a wpisana „od X zł"
 * rozjedzie się z ofertą przy pierwszej rozmowie. Mówimy o MODELU rozliczenia
 * („stała cena ustalana przed startem"), nie o liczbach.
 */

import type { Locale } from "@/lib/routes";

export type OfferOverviewContent = {
  seo: { title: string; description: string };
  h1: string;
  lead: string;
  profit: {
    name: string;
    tagline: string;
    /** Początek i koniec kalendarza 14 dni. */
    first: { day: string; text: string };
    last: { day: string; text: string };
    /** Zakres i cena: obietnica i warunek, na jakim jest ważna. */
    facts: { value: string; note: string }[];
    cta: string;
  };
  categories: { heading: string };
  breadcrumb: { label: string; home: string; offer: string };
};

export type OfferCategoryContent = {
  other: string;
  backToOffer: string;
  breadcrumb: { label: string; home: string; offer: string };
};

/* ------------------------------------------------------- /oferta (przegląd) */

export const OFFER_PAGE: Record<Locale, OfferOverviewContent> = {
  pl: {
    seo: {
      title: "Oferta: strony, sklepy, AI i lokalne SEO Rzeszów | PROJSTOG",
      description:
        "Strony firmowe, sklepy, automatyzacje AI, widoczność w Google i opieka " +
        "po uruchomieniu. Zakres i stałą cenę dostajesz na piśmie przed startem. " +
        "Rzeszów, Mielec i cała Polska.",
    },
    h1: "Oferta",
    lead: "Wybierz to, czego potrzebujesz. Zakres i cenę dostajesz na piśmie, zanim ruszy praca.",

    profit: {
      name: "Profit Site",
      tagline: "Strona firmowa gotowa w 14 dni, w stałej cenie.",
      first: { day: "Dzień 1", text: "Przekazujesz komplet treści i zdjęć." },
      last: { day: "Dzień 14", text: "Strona działa." },
      facts: [
        {
          value: "Zakres na piśmie",
          note: "Lista podstron i funkcji do akceptacji, zanim ruszy praca.",
        },
        {
          value: "Jedna stała cena",
          note: "Zmienia się tylko wtedy, gdy poszerzysz zakres.",
        },
      ],
      cta: "Zapytaj o Profit Site",
    },

    categories: { heading: "Usługi" },

    breadcrumb: { label: "Okruszki nawigacyjne", home: "Strona główna", offer: "Oferta" },
  },

  en: {
    seo: {
      title: "Services: websites, stores, AI and local SEO | PROJSTOG",
      description:
        "Company websites, stores, AI automation, Google visibility and ongoing " +
        "care. You get the scope and a fixed price in writing before we start. " +
        "Based in Rzeszów and Mielec, Poland.",
    },
    h1: "Services",
    lead: "Pick what you need. You get the scope and the price in writing before work starts.",

    profit: {
      name: "Profit Site",
      tagline: "A company website live in 14 days, at a fixed price.",
      first: { day: "Day 1", text: "You hand over all texts and photos." },
      last: { day: "Day 14", text: "Your site is live." },
      facts: [
        {
          value: "Scope in writing",
          note: "A list of pages and features you approve before work starts.",
        },
        {
          value: "One fixed price",
          note: "It changes only if you decide to widen the scope.",
        },
      ],
      cta: "Ask about Profit Site",
    },

    categories: { heading: "Individual services" },

    breadcrumb: { label: "Breadcrumb", home: "Home", offer: "Services" },
  },
};

/* ------------------------------------------------ /oferta/[kategoria] */

export const OFFER_CATEGORY_PAGE: Record<Locale, OfferCategoryContent> = {
  pl: {
    other: "Inne usługi",
    backToOffer: "Cała oferta",
    breadcrumb: { label: "Okruszki nawigacyjne", home: "Strona główna", offer: "Oferta" },
  },
  en: {
    other: "Other services",
    backToOffer: "All services",
    breadcrumb: { label: "Breadcrumb", home: "Home", offer: "Services" },
  },
};
