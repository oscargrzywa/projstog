/**
 * Dane firmy — NAP (nazwa, adres, telefon).
 *
 * ⚠ To jest ŹRÓDŁO PRAWDY dla JSON-LD, stopki, strony kontaktu i sitemapy.
 * NAP musi być IDENTYCZNY tutaj, w wizytówce Google Moja Firma i w katalogach
 * firm. Rozjazd choćby w formacie telefonu osłabia sygnały lokalne.
 */

/**
 * Firma działa w Rzeszowie, właściciel mieszka w Mielcu (2026-10-14).
 * Nazwy miast tylko w tytułach i opisach SEO, JSON-LD i danych firmy —
 * nie w widocznej treści (decyzja właściciela 2026-12-19).
 * Adres rejestrowy — z CEIDG — jest w Rzeszowie i to on trafia do JSON-LD.
 * Podstron miast nie ma (decyzja z 2026-09-29).
 */
const VOIVODESHIP = "podkarpackie";

export const SITE = {
  name: "PROJSTOG",
  /** Firma przedsiębiorcy — dokładnie jak w CEIDG. */
  legalName: "PROJSTOG Oscar Grzywa",
  owner: "Oscar Grzywa",
  nip: "8172228348",
  regon: "545844575",

  /** Miasta działania — do JSON-LD. */
  cities: ["Rzeszów", "Mielec"],

  /**
   * Domena produkcyjna — baza dla canonical, OG i sitemapy.
   * ⚠ Z `www`: hosting przekierowuje `projstog.pl` (308) na `www.projstog.pl`.
   * Canonical musi wskazywać adres docelowy, nie przekierowanie.
   */
  url: "https://www.projstog.pl",

  email: "biuro@projstog.pl",

  /** Format do wyświetlenia. */
  phone: "+48 730 771 568",
  /** Format E.164 — do `tel:` i do JSON-LD. */
  phoneRaw: "+48730771568",

  /** Stałe miejsce wykonywania działalności — wg CEIDG. */
  address: {
    street: "ul. Jana i Jędrzeja Śniadeckich 20D/7",
    city: "Rzeszów",
    postalCode: "35-006",
    region: VOIVODESHIP,
    country: "PL",
  },

  /** Współrzędne pinezki z wizytówki Google. */
  geo: { latitude: 50.041141, longitude: 22.016002 },

  /** Wizytówka w Mapach Google (stały link po CID profilu). */
  mapsUrl: "https://www.google.com/maps?cid=4443834914241095971",
  /** Ten sam CID, do mapy osadzonej na stronie kontaktu. */
  mapsCid: "4443834914241095971",

  /**
   * Obszar obsługi — cała Polska (decyzja właściciela, 2026-10-09).
   * Do `areaServed` w JSON-LD.
   */
  areaServed: { country: "PL", name: "Polska" },

  /** Godziny pracy — identyczne jak w wizytówce Google (pn–pt 9–17). */
  hours: { days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "09:00", closes: "17:00" },

  social: {
    instagram: "https://www.instagram.com/oscargrzywa",
    linkedin: "https://www.linkedin.com/in/oscar-grzywa",
  },
} as const;
