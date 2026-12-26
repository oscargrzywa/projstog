/**
 * Polityka prywatności — treść.
 *
 * Opisuje wyłącznie to, co strona faktycznie robi: konfigurator zapytania
 * (wysyłka przez Resend), hosting na Vercelu i Google Analytics 4 po zgodzie
 * z banera (`components/CookieConsent.tsx`). Deklarowanie niestosowanych
 * narzędzi jest gorsze niż ich pominięcie.
 *
 * ⚠ Przy każdej zmianie: nowy dostawca, nowy skrypt, nowe pole formularza,
 * inne cookies — najpierw tutaj (PL i EN), potem na produkcję. I zmienić
 * PRIVACY_UPDATED_AT.
 */

import type { Locale } from "@/lib/routes";

export type PrivacyBlock = {
  text: string;
  /** Lista wypunktowana pod akapitem. */
  items?: string[];
};

export type PrivacySection = {
  heading: string;
  blocks: PrivacyBlock[];
};

type PrivacyPageCopy = {
  seo: { title: string; description: string };
  breadcrumbHome: string;
  breadcrumbLabel: string;
  h1: string;
  updated: string;
  intro: string;
  sections: PrivacySection[];
  contactHeading: string;
  contactBody: string;
};

/** ⚠ Aktualizować przy każdej zmianie treści polityki. */
export const PRIVACY_UPDATED_AT = "2026-12-26";

export const PRIVACY_PAGE: Record<Locale, PrivacyPageCopy> = {
  pl: {
    seo: {
      title: "Polityka prywatności | PROJSTOG",
      description:
        "Jakie dane zbiera projstog.pl, po co, komu są powierzane, jakich cookies używa strona i jakie masz prawa.",
    },
    breadcrumbHome: "Strona główna",
    breadcrumbLabel: "Okruszki nawigacyjne",
    h1: "Polityka prywatności",
    updated: "Ostatnia aktualizacja",

    intro:
      "Ta polityka opisuje, jakie dane zbiera strona projstog.pl, po co je zbieram, komu je powierzam, jakich cookies używa strona i jakie masz w związku z tym prawa.",

    sections: [
      {
        heading: "1. Administrator danych",
        blocks: [
          {
            text: "Administratorem Twoich danych osobowych jest Oscar Grzywa, prowadzący działalność gospodarczą pod firmą PROJSTOG Oscar Grzywa, ul. Jana i Jędrzeja Śniadeckich 20D/7, 35-006 Rzeszów, NIP 8172228348, REGON 545844575.",
          },
          {
            text: "Kontakt w sprawach dotyczących danych osobowych:",
            items: ["e-mail: biuro@projstog.pl", "telefon: +48 730 771 568"],
          },
        ],
      },
      {
        heading: "2. Jakie dane zbieram",
        blocks: [
          {
            text: "Z formularza zapytania — wyłącznie to, co sam wpiszesz:",
            items: [
              "imię (albo imię i nazwisko),",
              "numer telefonu lub adres e-mail,",
              "odpowiedzi na pytania o projekt: rodzaj usługi, zakres i termin,",
              "treść wiadomości, o ile ją napiszesz.",
            ],
          },
          {
            text: "Strona nie wymaga zakładania konta. Nie zbiera danych szczególnych kategorii — jeśli wpiszesz je w wiadomości, robisz to z własnej inicjatywy.",
          },
          {
            text: "Jeśli zgodzisz się na statystyki, Google Analytics zbiera dane o wizycie: odwiedzone podstrony, skąd trafiłeś na stronę, przybliżoną lokalizację (miasto), rodzaj urządzenia i przeglądarki. Google Analytics 4 nie zapisuje adresów IP.",
          },
          {
            text: "Serwer, na którym działa strona, zapisuje techniczne logi żądań (adres IP, czas, adres podstrony, informacje o przeglądarce). Służą wyłącznie diagnostyce i bezpieczeństwu.",
          },
        ],
      },
      {
        heading: "3. Cel i podstawa prawna",
        blocks: [
          {
            text: "Przetwarzam dane w tych celach i na tych podstawach:",
            items: [
              "odpowiedź na zapytanie i przygotowanie oferty — art. 6 ust. 1 lit. a RODO (zgoda zaznaczona w formularzu) oraz art. 6 ust. 1 lit. b RODO (działania na Twoje żądanie przed zawarciem umowy),",
              "statystyki odwiedzin — art. 6 ust. 1 lit. a RODO, czyli zgoda wyrażona w banerze, wymagana też przez art. 399 ustawy Prawo komunikacji elektronicznej,",
              "bezpieczeństwo strony, ochrona przed nadużyciami oraz ustalenie, dochodzenie i obrona roszczeń — art. 6 ust. 1 lit. f RODO, czyli mój prawnie uzasadniony interes.",
            ],
          },
          {
            text: "Podanie danych jest dobrowolne, ale bez telefonu albo adresu e-mail nie mam jak odpisać.",
          },
        ],
      },
      {
        heading: "4. Jak długo przechowuję dane",
        blocks: [
          {
            text: "Okresy przechowywania:",
            items: [
              "zapytanie, które nie kończy się współpracą — najpóźniej 12 miesięcy od ostatniego kontaktu albo do wycofania zgody, jeśli nastąpi wcześniej,",
              "korespondencja z klientem — przez czas współpracy, a potem do przedawnienia roszczeń, najdłużej 6 lat od jej zakończenia,",
              "dane w Google Analytics — najdłużej 14 miesięcy,",
              "logi serwera — najdłużej 30 dni.",
            ],
          },
        ],
      },
      {
        heading: "5. Komu powierzam dane",
        blocks: [
          {
            text: "Twoich danych nie sprzedaję i nie udostępniam nikomu do celów marketingowych. Powierzam je wyłącznie dostawcom, bez których strona nie działa:",
            items: [
              "Vercel Inc. — hosting strony; przez jego serwery przechodzi każde wejście na stronę i każda wiadomość z formularza,",
              "Resend (Plus Five Five, Inc.) — wysyłka wiadomości z formularza do mojej skrzynki,",
              "Google Ireland Ltd. — Google Analytics, wyłącznie jeśli zgodzisz się na statystyki, oraz Mapy Google, wyłącznie po włączeniu mapy na stronie kontaktu,",
              "dostawca mojej poczty e-mail — przechowywanie korespondencji.",
            ],
          },
          {
            text: "Vercel, Resend i Google (przez spółkę Google LLC) mogą przetwarzać dane w Stanach Zjednoczonych. Transfer odbywa się na podstawie decyzji Komisji Europejskiej o odpowiednim stopniu ochrony (EU-US Data Privacy Framework) albo standardowych klauzul umownych przyjętych przez Komisję (art. 45 i 46 RODO). Kopię tych zabezpieczeń dostaniesz na prośbę wysłaną na biuro@projstog.pl.",
          },
        ],
      },
      {
        heading: "6. Twoje prawa",
        blocks: [
          {
            text: "W odniesieniu do swoich danych masz prawo żądać:",
            items: [
              "dostępu do nich i otrzymania ich kopii,",
              "sprostowania danych nieprawidłowych,",
              "usunięcia danych,",
              "ograniczenia przetwarzania,",
              "przeniesienia danych,",
              "wniesienia sprzeciwu wobec przetwarzania opartego na prawnie uzasadnionym interesie.",
            ],
          },
          {
            text: "Zgodę z formularza wycofasz wiadomością na biuro@projstog.pl, a zgodę na statystyki — przyciskiem „Ustawienia cookies” w stopce. Wycofanie zgody nie wpływa na zgodność z prawem przetwarzania sprzed jej wycofania.",
          },
          {
            text: "Nie podejmuję wobec Ciebie decyzji w sposób zautomatyzowany i nie profiluję Cię.",
          },
          {
            text: "Przysługuje Ci skarga do organu nadzorczego: Prezes Urzędu Ochrony Danych Osobowych, ul. Stawki 2, 00-193 Warszawa.",
          },
        ],
      },
      {
        heading: "7. Pliki cookies",
        blocks: [
          {
            text: "Strona zapisuje w Twojej przeglądarce wyłącznie to, co wymieniam poniżej. Nie ma tu pikseli reklamowych, remarketingu, map ciepła ani nagrywania sesji.",
          },
          {
            text: "Niezbędne — działają zawsze:",
            items: [
              "projstog-cookie-consent (pamięć przeglądarki) — zapamiętuje Twoją decyzję z banera, żeby nie pytać ponownie; zostaje, dopóki nie wyczyścisz danych strony.",
            ],
          },
          {
            text: "Statystyczne — wyłącznie po Twojej zgodzie (Google Analytics 4):",
            items: [
              "_ga — odróżnia jednego odwiedzającego od drugiego, wygasa po 2 latach,",
              "_ga_<identyfikator> — zapamiętuje bieżącą wizytę, wygasa po 2 latach.",
            ],
          },
          {
            text: "Mapa Google na stronie kontaktu — ładuje się dopiero po kliknięciu „Pokaż mapę Google”. Google dostaje wtedy Twój adres IP i dane o przeglądarce, i może zapisać własne cookies (na przykład NID). Bez kliknięcia widzisz rysunek mapy z tej strony, a do Google nic nie trafia.",
          },
          {
            text: "Google Analytics ma wyłączone sygnały reklamowe i Google Signals, więc dane z tej strony nie służą do reklam.",
          },
          {
            text: "Odmowa nie ogranicza korzystania ze strony. Decyzję zmienisz w każdej chwili przyciskiem „Ustawienia cookies” w stopce — po wycofaniu zgody statystyki się wyłączają, a cookies _ga są usuwane. Cookies możesz też blokować i usuwać w ustawieniach przeglądarki.",
          },
        ],
      },
      {
        heading: "8. Bezpieczeństwo",
        blocks: [
          {
            text: "Połączenie ze stroną jest szyfrowane (HTTPS), więc dane z formularza nie są przesyłane otwartym tekstem.",
          },
          {
            text: "Formularz jest zabezpieczony przed botami, a wpisane dane są sprawdzane na serwerze przed wysłaniem wiadomości.",
          },
          {
            text: "Oprogramowanie strony jest aktualizowane, a dostęp do skrzynki z zapytaniami chroni uwierzytelnianie dwuskładnikowe.",
          },
        ],
      },
      {
        heading: "9. Zmiany polityki",
        blocks: [
          {
            text: "Politykę aktualizuję, gdy zmienia się zakres zbieranych danych, cookies albo lista dostawców. Datę ostatniej zmiany podaję na górze strony.",
          },
        ],
      },
    ],

    contactHeading: "Pytania o dane",
    contactBody:
      "Jeśli coś w tym dokumencie jest niejasne albo chcesz skorzystać ze swoich praw — napisz albo zadzwoń. Odpowiadam osobiście.",
  },

  en: {
    seo: {
      title: "Privacy Policy | PROJSTOG",
      description:
        "What data projstog.pl collects, why, who it is entrusted to, which cookies the site uses and what rights you have.",
    },
    breadcrumbHome: "Home",
    breadcrumbLabel: "Breadcrumb",
    h1: "Privacy Policy",
    updated: "Last updated",

    intro:
      "This policy describes what data projstog.pl collects, why, who it is entrusted to, which cookies the site uses and what rights you have in connection with it.",

    sections: [
      {
        heading: "1. Data controller",
        blocks: [
          {
            text: "The controller of your personal data is Oscar Grzywa, trading as PROJSTOG Oscar Grzywa, ul. Jana i Jędrzeja Śniadeckich 20D/7, 35-006 Rzeszów, Poland, tax ID (NIP) 8172228348, REGON 545844575.",
          },
          {
            text: "Contact for data protection matters:",
            items: ["email: biuro@projstog.pl", "phone: +48 730 771 568"],
          },
        ],
      },
      {
        heading: "2. What data is collected",
        blocks: [
          {
            text: "From the enquiry form — only what you type in yourself:",
            items: [
              "your first name (or full name),",
              "phone number or email address,",
              "your answers about the project: type of service, scope and timing,",
              "the message text, if you write one.",
            ],
          },
          {
            text: "The site requires no account. It does not collect special categories of data — if you enter them in a message, you do so on your own initiative.",
          },
          {
            text: "If you agree to statistics, Google Analytics collects data about the visit: pages viewed, where you came from, approximate location (city), device and browser type. Google Analytics 4 does not store IP addresses.",
          },
          {
            text: "The server hosting the site records technical request logs (IP address, time, page address, browser information). They are used only for diagnostics and security.",
          },
        ],
      },
      {
        heading: "3. Purpose and legal basis",
        blocks: [
          {
            text: "Data is processed for these purposes and on these bases:",
            items: [
              "answering your enquiry and preparing a quote — Art. 6(1)(a) GDPR (consent ticked in the form) and Art. 6(1)(b) GDPR (steps taken at your request before entering into a contract),",
              "visit statistics — Art. 6(1)(a) GDPR, i.e. the consent given in the banner, also required by Art. 399 of the Polish Electronic Communications Law,",
              "site security, protection against abuse and establishing, pursuing or defending legal claims — Art. 6(1)(f) GDPR, i.e. legitimate interest.",
            ],
          },
          {
            text: "Providing data is voluntary, but without a phone number or email address there is no way to reply.",
          },
        ],
      },
      {
        heading: "4. How long data is kept",
        blocks: [
          {
            text: "Retention periods:",
            items: [
              "an enquiry that does not lead to cooperation — at most 12 months from the last contact, or until you withdraw consent if that happens sooner,",
              "client correspondence — for the duration of the cooperation and then until claims become time-barred, at most 6 years after it ends,",
              "Google Analytics data — at most 14 months,",
              "server logs — at most 30 days.",
            ],
          },
        ],
      },
      {
        heading: "5. Who the data is entrusted to",
        blocks: [
          {
            text: "Your data is never sold and never shared for marketing. It is entrusted only to providers the site cannot run without:",
            items: [
              "Vercel Inc. — website hosting; every visit and every form message passes through its servers,",
              "Resend (Plus Five Five, Inc.) — delivering form messages to my inbox,",
              "Google Ireland Ltd. — Google Analytics, only if you agree to statistics, and Google Maps, only once you turn on the map on the contact page,",
              "my email provider — storing correspondence.",
            ],
          },
          {
            text: "Vercel, Resend and Google (through Google LLC) may process data in the United States. Transfers rely on the European Commission's adequacy decision (EU-US Data Privacy Framework) or standard contractual clauses adopted by the Commission (Articles 45 and 46 GDPR). You can get a copy of these safeguards by writing to biuro@projstog.pl.",
          },
        ],
      },
      {
        heading: "6. Your rights",
        blocks: [
          {
            text: "In relation to your data you have the right to request:",
            items: [
              "access to it and a copy of it,",
              "rectification of inaccurate data,",
              "erasure,",
              "restriction of processing,",
              "data portability,",
              "to object to processing based on legitimate interest.",
            ],
          },
          {
            text: "You withdraw the form consent by writing to biuro@projstog.pl, and the statistics consent with the “Cookie settings” button in the footer. Withdrawal does not affect the lawfulness of processing carried out before it.",
          },
          {
            text: "No automated decisions are made about you and you are not profiled.",
          },
          {
            text: "You may lodge a complaint with the supervisory authority: President of the Personal Data Protection Office (UODO), ul. Stawki 2, 00-193 Warsaw, Poland.",
          },
        ],
      },
      {
        heading: "7. Cookies",
        blocks: [
          {
            text: "The site stores in your browser only what is listed below. There is no advertising pixel, no remarketing, no heatmaps and no session recording.",
          },
          {
            text: "Necessary — always active:",
            items: [
              "projstog-cookie-consent (browser storage) — remembers your banner choice so you are not asked again; stays until you clear the site data.",
            ],
          },
          {
            text: "Statistics — only with your consent (Google Analytics 4):",
            items: [
              "_ga — tells one visitor from another, expires after 2 years,",
              "_ga_<id> — keeps track of the current visit, expires after 2 years.",
            ],
          },
          {
            text: "The Google map on the contact page loads only after you click “Show the Google map”. Google then receives your IP address and browser details, and may store its own cookies (for example NID). Until you click, you see a drawn map served by this site and nothing is sent to Google.",
          },
          {
            text: "Google Analytics runs with advertising signals and Google Signals turned off, so data from this site is not used for ads.",
          },
          {
            text: "Declining does not limit your use of the site. You can change your choice at any time with the “Cookie settings” button in the footer — once consent is withdrawn, statistics stop and the _ga cookies are deleted. You can also block and delete cookies in your browser settings.",
          },
        ],
      },
      {
        heading: "8. Security",
        blocks: [
          {
            text: "The connection to the site is encrypted (HTTPS), so form data is not sent in plain text.",
          },
          {
            text: "The form is protected against bots, and everything entered is validated on the server before any message is sent.",
          },
          {
            text: "The site software is kept up to date, and access to the enquiry inbox is protected with two-factor authentication.",
          },
        ],
      },
      {
        heading: "9. Changes to this policy",
        blocks: [
          {
            text: "This policy is updated whenever the scope of collected data, the cookies or the list of providers changes. The date of the last change is shown at the top of the page.",
          },
        ],
      },
    ],

    contactHeading: "Questions about your data",
    contactBody:
      "If anything here is unclear, or you want to exercise your rights — write or call. I answer personally.",
  },
};
