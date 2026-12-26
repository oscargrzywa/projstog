/**
 * Treści strony kontaktu i formularza.
 *
 * Pytania i teksty samego formularza mieszkają w `content/pages/inquiry.ts` —
 * trafiają do paczki klienta, a te z tego pliku nie. Stąd importują je strona
 * kontaktu (treść) i `app/api/contact` (walidacja).
 *
 * Słowniki interfejsu (`content/dictionary.ts`) celowo NIE puchną o te teksty —
 * mieszkają tu, bo dotyczą jednej strony.
 */

import type { Locale } from "@/lib/routes";

/* ==========================================================================
   Wybór usługi w formularzu
   ==========================================================================

   Wartości pokrywają się ze slugami 4 kategorii z `content/services.ts`
   plus „inne". Przesyłamy slug, nie etykietę — dzięki temu serwer waliduje
   wartość z zamkniętej listy, niezależnie od języka formularza.
*/

export const SERVICE_VALUES = [
  "strony-i-sklepy",
  "sztuczna-inteligencja",
  "marketing-i-widocznosc",
  "opieka-i-wsparcie",
  "inne",
] as const;

export type ServiceValue = (typeof SERVICE_VALUES)[number];

export function isServiceValue(value: unknown): value is ServiceValue {
  return (
    typeof value === "string" &&
    (SERVICE_VALUES as readonly string[]).includes(value)
  );
}

/** Etykiety usług po polsku — do treści maila wysyłanego właścicielowi. */
export const SERVICE_EMAIL_LABELS: Record<ServiceValue, string> = {
  "strony-i-sklepy": "Strony i sklepy internetowe",
  "sztuczna-inteligencja": "Sztuczna inteligencja i automatyzacje",
  "marketing-i-widocznosc": "Marketing i widoczność",
  "opieka-i-wsparcie": "Opieka i wsparcie",
  inne: "Inne",
};

/* ==========================================================================
   Limity — jedno źródło prawdy dla klienta i serwera
   ==========================================================================

   ⚠ Klient używa ich jako `maxLength`, serwer jako twardej walidacji.
   Nigdy nie ufamy temu, że przeglądarka je wymusiła.
*/

export const FIELD_LIMITS = {
  name: { min: 2, max: 100 },
  phone: { min: 7, max: 30 },
  email: { min: 5, max: 160 },
  message: { min: 0, max: 2000 },
} as const;

/** Nazwa pola-pułapki. Musi brzmieć wiarygodnie dla bota wypełniającego formularze. */
export const HONEYPOT_FIELD = "nazwa-firmy-www";

/* ==========================================================================
   Treść strony (Server Component — nie trafia do paczki klienta)
   ========================================================================== */

type ContactPageCopy = {
  seo: { title: string; description: string };
  breadcrumbHome: string;
  /** Etykieta dostępności nawigacji okruszków. */
  crumbsLabel: string;
  h1: string;
  lead: string;
  hours: string;
  /** Dane rejestrowe z CEIDG. */
  companyHeading: string;
  companyLabels: { name: string; nip: string; regon: string; address: string };
  companyLink: string;
  /** Przycisk kopiowania NIP / REGON (wyspa `CopyValue`). */
  copyLabel: string;
  copyAllLabel: string;
  copiedLabel: string;
  /** Mapa z wizytówką Google (wyspa `CompanyMap`). */
  map: { heading: string; show: string; note: string; open: string; frameTitle: string };
};

export const CONTACT_PAGE: Record<Locale, ContactPageCopy> = {
  pl: {
    seo: {
      title: "Kontakt — strony internetowe Rzeszów / Mielec | PROJSTOG",
      description:
        "Zadzwoń, napisz albo wypełnij formularz. Rozmawiasz od razu z osobą, która zrobi Twój projekt — bez pośredników. Rzeszów i Mielec, woj. podkarpackie.",
    },
    breadcrumbHome: "Strona główna",
    crumbsLabel: "Ścieżka nawigacji",
    h1: "Kontakt",
    lead: "Zadzwoń, napisz albo wybierz usługi i wyślij zapytanie.",
    hours: "Od poniedziałku do piątku, 9:00–17:00",
    companyHeading: "Dane do faktury",
    companyLabels: { name: "Firma", nip: "NIP", regon: "REGON", address: "Adres" },
    companyLink: "Sprawdź wpis w CEIDG",
    copyLabel: "Kopiuj",
    copyAllLabel: "Kopiuj wszystkie dane",
    copiedLabel: "Skopiowano",
    map: {
      heading: "Firma w Mapach Google",
      show: "Pokaż mapę Google",
      note: "Po kliknięciu Google może zapisać w przeglądarce swoje cookies.",
      open: "Otwórz w Mapach",
      frameTitle: "Mapa Google z wizytówką firmy PROJSTOG",
    },
  },
  en: {
    seo: {
      title: "Contact — Oscar Grzywa, PROJSTOG Rzeszów / Mielec",
      description:
        "Call, write or use the contact form. You talk straight to the person who will build your project — no middlemen. Rzeszów and Mielec, south-eastern Poland.",
    },
    breadcrumbHome: "Home",
    crumbsLabel: "Breadcrumb",
    h1: "Contact",
    lead: "Call, write or pick the services and send your enquiry.",
    hours: "Monday to Friday, 9:00–17:00",
    companyHeading: "Company details",
    companyLabels: { name: "Company", nip: "Tax ID (NIP)", regon: "REGON", address: "Address" },
    companyLink: "Check the public register",
    copyLabel: "Copy",
    copyAllLabel: "Copy all details",
    copiedLabel: "Copied",
    map: {
      heading: "On Google Maps",
      show: "Show the Google map",
      note: "Once you click, Google may store its cookies in your browser.",
      open: "Open in Maps",
      frameTitle: "Google map with the PROJSTOG business profile",
    },
  },
};

/** Publiczny wpis w CEIDG — wyszukiwarka po NIP. */
export const CEIDG_URL = "https://aplikacja.ceidg.gov.pl/ceidg/ceidg.public.ui/search.aspx";
