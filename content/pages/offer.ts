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
    /** Zakres, termin, cena — obietnica i warunek, na jakim jest ważna. */
    pillars: { value: string; note: string }[];
    includesHeading: string;
    includes: string[];
    cta: string;
  };
  categories: { heading: string };
  process: {
    heading: string;
    steps: { name: string; description: string }[];
  };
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
        "Profit Site: strona o ustalonym zakresie, uruchomienie w 14 dni, " +
        "stała cena podana przed startem. Do tego sklepy, automatyzacje AI, " +
        "widoczność w Google i opieka po uruchomieniu. Rzeszów, Mielec i cała Polska.",
    },
    h1: "Oferta",
    lead: "Zacznij od gotowego pakietu albo wybierz samą usługę, której potrzebujesz.",

    profit: {
      name: "Profit Site",
      tagline: "Strona firmowa gotowa w 14 dni, w stałej cenie.",
      pillars: [
        {
          value: "Zakres na piśmie",
          note: "Lista podstron i funkcji do akceptacji, zanim ruszy praca.",
        },
        {
          value: "14 dni do uruchomienia",
          note: "Liczone od dnia, w którym przekażesz komplet treści i zdjęć.",
        },
        {
          value: "Jedna stała cena",
          note: "Zmienia się tylko wtedy, gdy sam poszerzysz zakres.",
        },
      ],
      includesHeading: "W pakiecie",
      includes: [
        "Projekt pod Twoją firmę, nie szablon",
        "Strona główna, oferta, realizacje, o firmie i kontakt",
        "Teksty napisane po rozmowie z Tobą",
        "Formularz, który wysyła zapytania na Twój e-mail",
        "Podstawy SEO i dane firmy dla Google",
        "Statystyki: widzisz, skąd przychodzą klienci",
        "Szkolenie i poprawki po uruchomieniu",
      ],
      cta: "Zapytaj o Profit Site",
    },

    categories: { heading: "Usługi" },

    process: {
      heading: "Jak to przebiega",
      steps: [
        {
          name: "Rozmowa",
          description: "Mówisz, czego potrzebujesz. Dostajesz spisany zakres, termin i cenę.",
        },
        {
          name: "Projekt",
          description: "Widzisz układ i wygląd strony. Poprawki na tym etapie nic nie kosztują.",
        },
        {
          name: "Realizacja",
          description: "Strona powstaje pod roboczym adresem, więc śledzisz ją na bieżąco.",
        },
        {
          name: "Uruchomienie",
          description: "Domena, certyfikat, statystyki i sprawdzenie, czy Google widzi stronę.",
        },
        {
          name: "Opieka",
          description: "Kopie zapasowe, aktualizacje i zmiany. Dzwonisz do tej samej osoby.",
        },
      ],
    },

    breadcrumb: { label: "Okruszki nawigacyjne", home: "Strona główna", offer: "Oferta" },
  },

  en: {
    seo: {
      title: "Services: websites, stores, AI and local SEO | PROJSTOG",
      description:
        "Profit Site: a website with an agreed scope, live in 14 days, at a " +
        "fixed price quoted before we start. Plus stores, AI automation, " +
        "Google visibility and ongoing care. Based in Rzeszów and Mielec, Poland.",
    },
    h1: "Services",
    lead: "Start with a ready-made package or pick just the service you need.",

    profit: {
      name: "Profit Site",
      tagline: "A company website live in 14 days, at a fixed price.",
      pillars: [
        {
          value: "Scope in writing",
          note: "A list of pages and features you approve before work starts.",
        },
        {
          value: "14 days to launch",
          note: "Counted from the day you hand over all texts and photos.",
        },
        {
          value: "One fixed price",
          note: "It changes only if you decide to widen the scope.",
        },
      ],
      includesHeading: "In the package",
      includes: [
        "A design made for your business, not a template",
        "Home, services, work, about and contact pages",
        "Copy written after a conversation with you",
        "A form that sends enquiries to your inbox",
        "SEO basics and company details for Google",
        "Statistics: you see where customers come from",
        "Training and fixes after launch",
      ],
      cta: "Ask about Profit Site",
    },

    categories: { heading: "Individual services" },

    process: {
      heading: "How it goes",
      steps: [
        {
          name: "Conversation",
          description: "You say what you need. You get a written scope, deadline and price.",
        },
        {
          name: "Design",
          description: "You see the layout and look. Changes at this stage cost nothing.",
        },
        {
          name: "Build",
          description: "The site grows at a draft address, so you can follow along.",
        },
        {
          name: "Launch",
          description: "Domain, certificate, statistics and a check that Google sees the site.",
        },
        {
          name: "Care",
          description: "Backups, updates and changes. You call the same person.",
        },
      ],
    },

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
