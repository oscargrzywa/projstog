/**
 * Konfigurator zapytania — pytania i teksty (components/Inquiry).
 *
 * Trafia do paczki klienta, więc tylko to, co faktycznie widać w dymku.
 * Odpowiedzi składają się na treść wiadomości e-mail; `service` mapuje wybór
 * na zamkniętą listę, którą waliduje `app/api/contact/route.ts`.
 *
 * ⚠ Bez kwot — cennik nie jest publiczny (patrz content/pages/offer.ts).
 */

import type { ServiceValue } from "@/content/pages/contact";
import type { Locale } from "@/lib/routes";

type Question = { question: string; options: string[] };

export type Need = {
  id: string;
  label: string;
  service: ServiceValue;
  /** Drugie pytanie, zależne od wyboru. Brak = od razu pytanie o termin. */
  detail?: Question;
};

export type InquiryCopy = {
  needQuestion: string;
  needs: Need[];
  when: Question;
  contactQuestion: string;
  /** „Krok 1 z 4" — {n} i {total} podstawia komponent. */
  progress: string;
  change: string;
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
    needQuestion: "Czego potrzebujesz?",
    needs: [
      {
        id: "strona",
        label: "Strony firmowej",
        service: "strony-i-sklepy",
        detail: {
          question: "Masz już stronę?",
          options: ["Nie, to będzie pierwsza", "Tak, ale chcę nową", "Tak, wystarczą poprawki"],
        },
      },
      {
        id: "sklep",
        label: "Sklepu internetowego",
        service: "strony-i-sklepy",
        detail: {
          question: "Ile produktów chcesz sprzedawać?",
          options: ["Do 50", "Od 50 do 500", "Ponad 500"],
        },
      },
      {
        id: "automatyzacja",
        label: "Automatyzacji albo chatbota",
        service: "sztuczna-inteligencja",
        detail: {
          question: "Co zajmuje Ci najwięcej czasu?",
          options: ["Odpisywanie klientom", "Przepisywanie danych", "Pilnowanie zapytań", "Coś innego"],
        },
      },
      {
        id: "widocznosc",
        label: "Klientów z Google",
        service: "marketing-i-widocznosc",
        detail: {
          question: "Od czego zaczynamy?",
          options: ["Wizytówka i wyniki Google", "Social media", "Teksty na stronę"],
        },
      },
      {
        id: "opieka",
        label: "Opieki nad stroną",
        service: "opieka-i-wsparcie",
        detail: {
          question: "Co się dzieje ze stroną?",
          options: ["Coś nie działa", "Potrzebuję zmian", "Chcę stałej opieki"],
        },
      },
      { id: "inne", label: "Czegoś innego", service: "inne" },
    ],
    when: {
      question: "Na kiedy?",
      options: ["Jak najszybciej", "W ciągu miesiąca", "Za 2–3 miesiące", "Jeszcze nie wiem"],
    },
    contactQuestion: "Jak się z Tobą skontaktować?",
    progress: "Krok {n} z {total}",
    change: "zmień",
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
    needQuestion: "What do you need?",
    needs: [
      {
        id: "strona",
        label: "A company website",
        service: "strony-i-sklepy",
        detail: {
          question: "Do you already have a website?",
          options: ["No, this is the first one", "Yes, but I want a new one", "Yes, it just needs fixes"],
        },
      },
      {
        id: "sklep",
        label: "An online store",
        service: "strony-i-sklepy",
        detail: {
          question: "How many products will you sell?",
          options: ["Up to 50", "50 to 500", "More than 500"],
        },
      },
      {
        id: "automatyzacja",
        label: "Automation or a chatbot",
        service: "sztuczna-inteligencja",
        detail: {
          question: "What takes up most of your time?",
          options: ["Replying to customers", "Copying data", "Keeping track of enquiries", "Something else"],
        },
      },
      {
        id: "widocznosc",
        label: "Customers from Google",
        service: "marketing-i-widocznosc",
        detail: {
          question: "Where do we start?",
          options: ["Google profile and search", "Social media", "Website copy"],
        },
      },
      {
        id: "opieka",
        label: "Website care",
        service: "opieka-i-wsparcie",
        detail: {
          question: "What is going on with the site?",
          options: ["Something is broken", "I need changes", "I want ongoing care"],
        },
      },
      { id: "inne", label: "Something else", service: "inne" },
    ],
    when: {
      question: "When do you need it?",
      options: ["As soon as possible", "Within a month", "In 2–3 months", "Not sure yet"],
    },
    contactQuestion: "How can I reach you?",
    progress: "Step {n} of {total}",
    change: "change",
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
