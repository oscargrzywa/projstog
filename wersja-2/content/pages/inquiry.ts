/**
 * Zapytanie jako zdanie (components/Message).
 *
 * Klient układa wiadomość z gotowych kawałków. Każda opcja musi pasować
 * gramatycznie do słów przed nią, bo całe zdanie trafia do maila tak, jak
 * widać je na ekranie. `service` mapuje wybór na zamkniętą listę, którą
 * waliduje `app/api/contact/route.ts`.
 *
 * ⚠ Bez kwot — cennik nie jest publiczny (patrz content/pages/offer.ts).
 */

import type { ServiceValue } from "@/content/pages/contact";
import type { Locale } from "@/lib/routes";

/** Fragment do wyboru: stałe słowa przed nim i lista możliwości. */
type Blank = { before: string; label: string; options: string[] };

export type Need = {
  id: string;
  label: string;
  service: ServiceValue;
  /** Drugie zdanie, zależne od wyboru. */
  detail?: Blank;
};

export type InquiryCopy = {
  need: { before: string; label: string };
  needs: Need[];
  when: Blank;
  next: string;
  contactQuestion: string;
  fields: {
    name: { label: string; error: string };
    phone: { label: string; error: string };
    email: { label: string; error: string };
    message: { label: string; placeholder: string };
  };
  eitherHint: string;
  eitherError: string;
  consent: { before: string; linkText: string; after: string; error: string };
  submit: string;
  submitting: string;
  sent: { heading: string; body: string; again: string };
  errors: { validation: string; network: string; server: string };
};

export const INQUIRY: Record<Locale, InquiryCopy> = {
  pl: {
    need: { before: "Potrzebuję", label: "Czego potrzebujesz" },
    needs: [
      {
        id: "strona",
        label: "strony firmowej",
        service: "strony-i-sklepy",
        detail: {
          before: "",
          label: "Czy masz już stronę",
          options: ["Nie mam jeszcze żadnej", "Mam starą i chcę nową", "Mam już swoją, wystarczą poprawki"],
        },
      },
      {
        id: "sklep",
        label: "sklepu internetowego",
        service: "strony-i-sklepy",
        detail: {
          before: "Chcę sprzedawać",
          label: "Liczba produktów",
          options: ["do 50 produktów", "od 50 do 500 produktów", "ponad 500 produktów"],
        },
      },
      {
        id: "automatyzacja",
        label: "automatyzacji albo chatbota",
        service: "sztuczna-inteligencja",
        detail: {
          before: "Najwięcej czasu zajmuje mi",
          label: "Co zajmuje najwięcej czasu",
          options: ["odpisywanie klientom", "przepisywanie danych", "pilnowanie zapytań", "coś innego"],
        },
      },
      {
        id: "widocznosc",
        label: "klientów z Google",
        service: "marketing-i-widocznosc",
        detail: {
          before: "Najważniejsze są",
          label: "Co jest najważniejsze",
          options: ["wizytówka i wyniki Google", "social media", "teksty na stronę"],
        },
      },
      {
        id: "opieka",
        label: "opieki nad stroną",
        service: "opieka-i-wsparcie",
        detail: {
          before: "",
          label: "Co się dzieje ze stroną",
          options: ["Coś na niej nie działa", "Chcę na niej coś zmienić", "Chcę stałej opieki"],
        },
      },
      { id: "inne", label: "czegoś innego", service: "inne" },
    ],
    when: {
      before: "Zacznijmy",
      label: "Termin",
      options: ["jak najszybciej", "w ciągu miesiąca", "za 2–3 miesiące", "po spokojnej rozmowie"],
    },
    next: "Wyślij tę wiadomość",
    contactQuestion: "Gdzie mam odpowiedzieć?",
    fields: {
      name: { label: "Imię", error: "Wpisz imię, co najmniej 2 znaki." },
      phone: { label: "Telefon", error: "Numer ma za mało cyfr." },
      email: { label: "E-mail", error: "Sprawdź adres: brakuje znaku @ albo domeny." },
      message: {
        label: "Chcesz coś dodać? (opcjonalnie)",
        placeholder: "Czym zajmuje się Twoja firma, adres obecnej strony…",
      },
    },
    eitherHint: "Wystarczy telefon albo e-mail.",
    eitherError: "Podaj telefon albo e-mail, żeby można było odpowiedzieć.",
    consent: {
      before: "Zgadzam się na przetwarzanie moich danych przez PROJSTOG Oscar Grzywa w celu odpowiedzi na to zapytanie (",
      linkText: "polityka prywatności",
      after: "). Zgodę mogę wycofać w każdej chwili.",
      error: "Zaznacz zgodę, bez niej nie wolno mi odpisać.",
    },
    submit: "Wyślij zapytanie",
    submitting: "Wysyłam…",
    sent: {
      heading: "Zapytanie wysłane",
      body: "Odpowiedź dostaniesz w ciągu jednego dnia roboczego. Jeśli sprawa jest pilna, zadzwoń: ",
      again: "Wyślij kolejne zapytanie",
    },
    errors: {
      validation: "Popraw zaznaczone pola i wyślij ponownie.",
      network: "Brak połączenia. Sprawdź internet i wyślij ponownie albo zadzwoń.",
      server: "Wiadomość nie wyszła. Napisz na biuro@projstog.pl albo zadzwoń.",
    },
  },

  en: {
    need: { before: "I need", label: "What you need" },
    needs: [
      {
        id: "strona",
        label: "a company website",
        service: "strony-i-sklepy",
        detail: {
          before: "",
          label: "Do you already have a website",
          options: ["It will be my first one", "I have an old one and want a new one", "I have one, it just needs fixes"],
        },
      },
      {
        id: "sklep",
        label: "an online store",
        service: "strony-i-sklepy",
        detail: {
          before: "I want to sell",
          label: "Number of products",
          options: ["up to 50 products", "50 to 500 products", "over 500 products"],
        },
      },
      {
        id: "automatyzacja",
        label: "an automation or a chatbot",
        service: "sztuczna-inteligencja",
        detail: {
          before: "Most of my time goes into",
          label: "What takes the most time",
          options: ["replying to customers", "copying data", "tracking enquiries", "something else"],
        },
      },
      {
        id: "widocznosc",
        label: "customers from Google",
        service: "marketing-i-widocznosc",
        detail: {
          before: "What matters most is",
          label: "What matters most",
          options: ["my Google profile and rankings", "social media", "website copy"],
        },
      },
      {
        id: "opieka",
        label: "someone to look after my website",
        service: "opieka-i-wsparcie",
        detail: {
          before: "",
          label: "What is going on with the website",
          options: ["Something is broken", "I want to change something", "I want ongoing care"],
        },
      },
      { id: "inne", label: "something else", service: "inne" },
    ],
    when: {
      before: "Let's start",
      label: "Timing",
      options: ["as soon as possible", "within a month", "in 2–3 months", "after a proper talk"],
    },
    next: "Send this message",
    contactQuestion: "Where should the reply go?",
    fields: {
      name: { label: "Name", error: "Enter your name, at least 2 characters." },
      phone: { label: "Phone", error: "This number is too short." },
      email: { label: "Email", error: "Check the address: the @ or the domain is missing." },
      message: {
        label: "Anything to add? (optional)",
        placeholder: "What your company does, your current website…",
      },
    },
    eitherHint: "A phone number or an email is enough.",
    eitherError: "Enter a phone number or an email so you can get a reply.",
    consent: {
      before: "I agree to PROJSTOG Oscar Grzywa processing my data to answer this enquiry (",
      linkText: "privacy policy",
      after: "). I can withdraw consent at any time.",
      error: "Tick the box, I am not allowed to reply without it.",
    },
    submit: "Send enquiry",
    submitting: "Sending…",
    sent: {
      heading: "Enquiry sent",
      body: "You will get a reply within one working day. If it is urgent, call ",
      again: "Send another enquiry",
    },
    errors: {
      validation: "Fix the highlighted fields and send again.",
      network: "No connection. Check your internet and send again, or call.",
      server: "The message did not go out. Write to biuro@projstog.pl or call.",
    },
  },
};
