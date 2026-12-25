/**
 * Teksty ramowe sekcji BLOG i REALIZACJE.
 *
 * Tu mieszka wyłącznie „obudowa" — nagłówki list, etykiety metadanych,
 * podpisy przycisków. Treść merytoryczna (wpisy, opisy realizacji) przychodzi
 * przez `lib/cms` i nigdy nie jest importowana z tego pliku.
 *
 * Dlaczego osobny plik, a nie `content/dictionary.ts`: słownik opisuje
 * nawigację i elementy obecne na każdej stronie. To są teksty dwóch
 * konkretnych sekcji — rosną razem z nimi i nie mają po co puchnąć
 * w pliku dzielonym przez cały serwis.
 *
 * Obie gałęzie muszą mieć identyczny kształt — pilnuje tego typ `PagesCopy`.
 */

import type { Locale } from "@/lib/routes";

/**
 * Znacznik treści do dopisania przez właściciela strony.
 *
 * Gdy pojawi się w `outcome` realizacji, podstrona pokazuje dyskretną
 * informację zamiast udawać, że opis jest gotowy. Świadomie NIE ukrywamy
 * takiego wpisu — niewidoczna luka to luka, o której nikt nie pamięta.
 */
export const TODO_MARKER = "[DO UZUPEŁNIENIA]";

const pl = {
  blog: {
    title: "Blog",
    lead:
      "Tu dowiesz się, co realnie decyduje o tym, czy Twoja strona zarabia: jak trafić do klientów przez Google, ile to kosztuje i jakie decyzje podjąć, zanim powstanie pierwsza linijka kodu. Bez marketingowej nowomowy i bez porad przepisanych z angielskich blogów.",
    empty:
      "Pierwsze wpisy są w przygotowaniu. Znajdziesz tu konkrety, nie wypełniacz.",
    readingTime: "min czytania",
    breadcrumbHome: "Strona główna",
    breadcrumbLabel: "Okruszki nawigacyjne",
    author: "Autor",
    published: "Opublikowano",
    updated: "Aktualizacja",
    tags: "Tagi",
    backToList: "Wszystkie wpisy",
    related: "Inne wpisy",
    cta: {
      heading: "Masz pytanie do tego tekstu?",
      body:
        "Jeśli coś z powyższego dotyczy Twojej firmy — napisz. Odpowiedź dostaniesz od autora tekstu, nie od działu obsługi.",
      button: "Zadaj pytanie",
    },
  },

  work: {
    title: "Realizacje",
    lead:
      "Każda z tych stron działa. Możesz ją otworzyć i sprawdzić sam.",
    empty: "Realizacje są w przygotowaniu.",
    industry: "Branża",
    location: "Skąd jest firma",
    outcome: "Po co powstała",
    tech: "Technologie",
    visitSite: "Otwórz stronę",
    backToList: "Wszystkie realizacje",
    todoNotice:
      "Opis tej realizacji czeka na uzupełnienie przez właściciela strony.",
    breadcrumbHome: "Strona główna",
    breadcrumbLabel: "Okruszki nawigacyjne",
    liveAt: "Adres",
    viewStudy: "Zobacz realizację",
    nextStudy: "Zobacz też",
    filterLabel: "Pokaż",
    filters: {
      all: "Wszystkie",
      katalog: "Sklepy i katalogi",
      firmowa: "Strony firmowe",
      rezerwacje: "Z rezerwacją online",
    },
  },
};

/* Bez `as const` — inaczej typ opisywałby konkretne polskie napisy
   i wersja angielska nie dałaby się do niego przypisać. */
export type PagesCopy = typeof pl;

const en: PagesCopy = {
  blog: {
    title: "Blog",
    lead:
      "What actually decides whether your website pays for itself: how customers find you in Google, what it really costs, and the choices to make before the first line of code. No marketing jargon, no advice copied from someone else's blog.",
    empty: "The first posts are being written. You will find substance here, not filler.",
    readingTime: "min read",
    breadcrumbHome: "Home",
    breadcrumbLabel: "Breadcrumb",
    author: "Author",
    published: "Published",
    updated: "Updated",
    tags: "Tags",
    backToList: "All posts",
    related: "More posts",
    cta: {
      heading: "A question about this piece?",
      body:
        "If any of the above applies to your company, write in. The answer comes from the person who wrote this, not from a support department.",
      button: "Ask a question",
    },
  },

  work: {
    title: "Work",
    lead:
      "Every one of these sites is live. Open it and check for yourself.",
    empty: "Case studies are on the way.",
    industry: "Industry",
    location: "Based in",
    outcome: "Why it exists",
    tech: "Stack",
    visitSite: "Visit the site",
    backToList: "All work",
    todoNotice: "This case study is still waiting for the owner to finish the copy.",
    breadcrumbHome: "Home",
    breadcrumbLabel: "Breadcrumb",
    liveAt: "Live at",
    viewStudy: "View the case study",
    nextStudy: "See also",
    filterLabel: "Show",
    filters: {
      all: "All",
      katalog: "Stores and catalogues",
      firmowa: "Company websites",
      rezerwacje: "With online booking",
    },
  },
};

const COPY: Record<Locale, PagesCopy> = { pl, en };

export function getPageCopy(locale: Locale): PagesCopy {
  return COPY[locale];
}

/**
 * Data w formacie właściwym dla języka strony.
 *
 * Mapowanie locale → tag BCP 47 jest decyzją redakcyjną (EN celujemy
 * w brytyjski zapis dzień-miesiąc-rok, nie amerykański), dlatego mieszka
 * przy tekstach, a nie w warstwie widoku. Formatowanie ręczne odpada —
 * polski wymaga dopełniacza miesiąca, który `Intl` zna, a `toLocaleDateString`
 * bez jawnego locale zwróciłby format serwera.
 */
export function formatDate(locale: Locale, iso: string): string {
  return new Intl.DateTimeFormat(locale === "pl" ? "pl-PL" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(iso));
}
