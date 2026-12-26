/**
 * Przykłady przy usługach: pokazują, jak dana usługa działa u klienta.
 * Klucz to slug usługi z `content/services.ts` (ten sam w obu językach).
 *
 * To scenki poglądowe, więc podpis zaczyna się od słowa „Przykład". Nie wpisywać
 * tu wymyślonych wyników, liczb klientów ani ocen. Zrzuty stron są prawdziwe
 * i prowadzą do realizacji.
 */

import type { Locale } from "@/lib/routes";

/** Rysunek kroku w automatyzacji (components/ServiceDemo). */
export type Sign = "form" | "sheet" | "calendar" | "message" | "pay" | "mail" | "box";

const DAILY = Array.from({ length: 30 }, (_, i) => i + 1);

export type Demo = { caption: string } & (
  | { kind: "work"; study: string }
  | {
      kind: "site";
      steps: { title: string; text: string }[];
      /** Strona w telefonie. `dial` to ekran połączenia po kliknięciu. */
      page: { brand: string; title: string; text: string; scope: string[]; reviews: string; call: string; dial: string };
    }
  | { kind: "flow"; steps: { sign: Sign; title: string; text: string }[] }
  | { kind: "chat"; clock?: { day: string; time: string; note: string }; lines: { from: "client" | "firm"; text: string }[] }
  | { kind: "board"; columns: { title: string; cards: string[] }[] }
  /** `map`: wynik na mapie zamiast na liście. */
  | { kind: "search"; map?: boolean; query: string; name: string; text: string; actions: string[] }
  | { kind: "plan"; days: { day: string; text: string }[] }
  | { kind: "rewrite"; beforeLabel: string; before: string; afterLabel: string; after: string }
  /** `days`: w które dni miesiąca coś się dzieje. */
  | { kind: "checks"; rows: { label: string; state: string; days: number[] }[] }
  | { kind: "booking"; dayLabel: string; days: string[]; hourLabel: string; hours: string[]; empty: string; done: string }
);

export const DEMOS: Record<Locale, Record<string, Demo>> = {
  pl: {
    "strona-one-page": {
      kind: "site",
      caption: "Przykład: droga klienta na jednej stronie",
      page: {
        brand: "Bramy i płoty",
        title: "Brama, która otwiera się sama",
        text: "Pomiar i montaż u Ciebie na miejscu.",
        scope: ["Bramy przesuwne", "Bramy skrzydłowe", "Ogrodzenia"],
        reviews: "Opinie",
        call: "Zadzwoń",
        dial: "Łączę…",
      },
      steps: [
        { title: "Wchodzi z telefonu", text: "Od razu widzi, czym się zajmujesz." },
        { title: "Przewija w dół", text: "Zakres, zdjęcia i opinie po kolei." },
        { title: "Klika „Zadzwoń”", text: "Numer wybiera się sam." },
      ],
    },
    "strona-firmowa": { kind: "work", study: "finanse-szelagowski", caption: "Strona firmowa klienta" },
    "sklep-internetowy": {
      kind: "flow",
      caption: "Przykład: jedno zamówienie",
      steps: [
        { sign: "pay", title: "Klient płaci BLIKIEM", text: "Zamówienie wpada do panelu." },
        { sign: "mail", title: "Faktura idzie mailem", text: "Wystawia się sama po zapłacie." },
        { sign: "box", title: "Kurier dostaje paczkę", text: "Ty tylko ją pakujesz." },
      ],
    },
    "blog-i-platforma-tresci": {
      kind: "search",
      caption: "Przykład: klient trafia na Twój wpis",
      query: "jak przygotować ogród na zimę",
      name: "Ogród przed zimą: co zrobić po kolei",
      text: "Wpis na blogu Twojej firmy",
      actions: ["Czyta poradę", "Poznaje ofertę", "Pisze do Ciebie"],
    },
    "automatyzacje-ai": {
      kind: "flow",
      caption: "Przykład: zapytanie ze strony",
      steps: [
        { sign: "form", title: "Klient wysyła formularz", text: "Pyta o wolny termin." },
        { sign: "sheet", title: "Dane wpadają do arkusza", text: "Bez przepisywania." },
        { sign: "calendar", title: "Termin trafia do kalendarza", text: "Klient dostaje potwierdzenie." },
        { sign: "message", title: "Ty dostajesz wiadomość", text: "Wszystko jest już gotowe." },
      ],
    },
    "chatboty-ai": {
      kind: "chat",
      caption: "Przykład: klient pyta po godzinach",
      clock: { day: "Sobota", time: "22:40", note: "Firma zamknięta, strona odpowiada" },
      lines: [
        { from: "client", text: "Dzień dobry, czy montujecie też bramy?" },
        { from: "firm", text: "Tak, bramy przesuwne i skrzydłowe. Jaką szerokość ma wjazd?" },
        { from: "client", text: "Około 4 metry" },
        { from: "firm", text: "Zostaw numer, a w poniedziałek rano zadzwonimy z wyceną." },
      ],
    },
    "systemy-crm": {
      kind: "board",
      caption: "Przykład: zapytania w jednym miejscu",
      columns: [
        { title: "Nowe", cards: ["Taras, pani Anna", "Płot, formularz"] },
        { title: "Oferta wysłana", cards: ["Wiata, zadzwoń jutro"] },
        { title: "Umówione", cards: ["Altana, 12 maja"] },
      ],
    },
    "aplikacje-na-zamowienie": {
      kind: "booking",
      caption: "Kliknij i sprawdź: rezerwacja terminu",
      dayLabel: "Dzień",
      days: ["Wtorek", "Środa", "Czwartek"],
      hourLabel: "Godzina",
      hours: ["9:00", "11:30", "15:00"],
      empty: "Wybierz dzień i godzinę",
      done: "Zarezerwowane:",
    },
    "google-moja-firma": {
      kind: "search",
      caption: "Przykład: ktoś szuka Twojej usługi",
      map: true,
      query: "hydraulik w pobliżu",
      name: "Twoja firma",
      text: "Otwarte teraz, na miejscu lub z dojazdem",
      actions: ["Zadzwoń", "Trasa", "Strona"],
    },
    "social-media": {
      kind: "plan",
      caption: "Przykład: tydzień publikacji",
      days: [
        { day: "Poniedziałek", text: "Zdjęcia z ostatniej realizacji" },
        { day: "Środa", text: "Odpowiedź na częste pytanie" },
        { day: "Piątek", text: "Wolne terminy na przyszły miesiąc" },
      ],
    },
    copywriting: {
      kind: "rewrite",
      caption: "Przykład: jedno zdanie z oferty",
      beforeLabel: "Przed",
      before: "Oferujemy kompleksowe usługi remontowe najwyższej jakości.",
      afterLabel: "Po",
      after: "Remontujemy łazienki. Wchodzimy raz i wychodzimy, gdy możesz wziąć prysznic.",
    },
    "hosting-i-administracja": {
      kind: "checks",
      caption: "Przykład: czego pilnuję za Ciebie",
      rows: [
        { label: "Kopia zapasowa", state: "Zrobiona dziś w nocy", days: DAILY },
        { label: "Certyfikat SSL", state: "Odnowiony", days: [11] },
        { label: "Domena", state: "Opłacona na kolejny rok", days: [19] },
        { label: "Aktualizacje", state: "Sprawdzone na kopii", days: [6, 14, 23, 30] },
      ],
    },
    "wsparcie-techniczne": {
      kind: "chat",
      caption: "Przykład: zwykła zmiana na stronie",
      lines: [
        { from: "client", text: "Zmienił nam się numer telefonu. Podmienisz na stronie?" },
        { from: "firm", text: "Jasne. Zmienię też w stopce i w wizytówce Google." },
        { from: "firm", text: "Gotowe, możesz sprawdzić." },
      ],
    },
  },
  en: {
    "strona-one-page": {
      kind: "site",
      caption: "Example: one visitor, one page",
      page: {
        brand: "Gates & fences",
        title: "A gate that opens by itself",
        text: "Measured and fitted at your place.",
        scope: ["Sliding gates", "Swing gates", "Fences"],
        reviews: "Reviews",
        call: "Call",
        dial: "Calling…",
      },
      steps: [
        { title: "Opens it on a phone", text: "Sees straight away what you do." },
        { title: "Scrolls down", text: "Services, photos and reviews in order." },
        { title: "Taps “Call”", text: "The number dials itself." },
      ],
    },
    "strona-firmowa": { kind: "work", study: "finanse-szelagowski", caption: "A client’s company website" },
    "sklep-internetowy": {
      kind: "flow",
      caption: "Example: a single order",
      steps: [
        { sign: "pay", title: "The customer pays online", text: "The order lands in your panel." },
        { sign: "mail", title: "The invoice is emailed", text: "Issued as soon as they pay." },
        { sign: "box", title: "The courier collects it", text: "All you do is pack." },
      ],
    },
    "blog-i-platforma-tresci": {
      kind: "search",
      caption: "Example: a customer finds your article",
      query: "how to prepare a garden for winter",
      name: "Your garden before winter, step by step",
      text: "An article on your company blog",
      actions: ["Reads the advice", "Sees your services", "Writes to you"],
    },
    "automatyzacje-ai": {
      kind: "flow",
      caption: "Example: an enquiry from the website",
      steps: [
        { sign: "form", title: "A customer sends the form", text: "They ask for a free slot." },
        { sign: "sheet", title: "The data goes to a sheet", text: "Nobody retypes it." },
        { sign: "calendar", title: "The slot goes to the calendar", text: "The customer gets a confirmation." },
        { sign: "message", title: "You get a message", text: "Everything is already done." },
      ],
    },
    "chatboty-ai": {
      kind: "chat",
      caption: "Example: a question after hours",
      clock: { day: "Saturday", time: "22:40", note: "Office closed, the site replies" },
      lines: [
        { from: "client", text: "Hi, do you install gates as well?" },
        { from: "firm", text: "Yes, sliding and swing gates. How wide is the driveway?" },
        { from: "client", text: "About 4 metres" },
        { from: "firm", text: "Leave your number and we will call with a quote on Monday morning." },
      ],
    },
    "systemy-crm": {
      kind: "board",
      caption: "Example: every enquiry in one place",
      columns: [
        { title: "New", cards: ["Deck, Anna", "Fence, web form"] },
        { title: "Quote sent", cards: ["Carport, call tomorrow"] },
        { title: "Booked", cards: ["Gazebo, 12 May"] },
      ],
    },
    "aplikacje-na-zamowienie": {
      kind: "booking",
      caption: "Click to try it: booking a slot",
      dayLabel: "Day",
      days: ["Tuesday", "Wednesday", "Thursday"],
      hourLabel: "Time",
      hours: ["9:00", "11:30", "15:00"],
      empty: "Pick a day and a time",
      done: "Booked:",
    },
    "google-moja-firma": {
      kind: "search",
      caption: "Example: someone needs your service",
      map: true,
      query: "plumber near me",
      name: "Your business",
      text: "Open now, on site or at your door",
      actions: ["Call", "Directions", "Website"],
    },
    "social-media": {
      kind: "plan",
      caption: "Example: a week of posts",
      days: [
        { day: "Monday", text: "Photos from the latest job" },
        { day: "Wednesday", text: "An answer to a common question" },
        { day: "Friday", text: "Free slots for next month" },
      ],
    },
    copywriting: {
      kind: "rewrite",
      caption: "Example: one sentence from an offer",
      beforeLabel: "Before",
      before: "We offer comprehensive renovation services of the highest quality.",
      afterLabel: "After",
      after: "We renovate bathrooms. We come once and leave when you can take a shower.",
    },
    "hosting-i-administracja": {
      kind: "checks",
      caption: "Example: what I look after for you",
      rows: [
        { label: "Backup", state: "Made last night", days: DAILY },
        { label: "SSL certificate", state: "Renewed", days: [11] },
        { label: "Domain", state: "Paid for another year", days: [19] },
        { label: "Updates", state: "Tested on a copy", days: [6, 14, 23, 30] },
      ],
    },
    "wsparcie-techniczne": {
      kind: "chat",
      caption: "Example: an everyday change",
      lines: [
        { from: "client", text: "Our phone number has changed. Can you update the site?" },
        { from: "firm", text: "Sure. I will change the footer and the Google profile too." },
        { from: "firm", text: "Done, have a look." },
      ],
    },
  },
};

export const REPLAY: Record<Locale, string> = { pl: "Odtwórz przykład ponownie", en: "Replay the example" };

/** Usługa, której przykład reprezentuje cały obszar na liście w /oferta. */
export const AREA_DEMO: Record<string, string> = {
  "strony-i-sklepy": "strona-firmowa",
  "sztuczna-inteligencja": "automatyzacje-ai",
  "marketing-i-widocznosc": "google-moja-firma",
  "opieka-i-wsparcie": "hosting-i-administracja",
};

/** Na stronie głównej tuż wyżej są zrzuty realizacji, więc strony pokazuje droga klienta. */
export const HOME_DEMO: Record<string, string> = {
  ...AREA_DEMO,
  "strony-i-sklepy": "strona-one-page",
  "sztuczna-inteligencja": "chatboty-ai",
};
