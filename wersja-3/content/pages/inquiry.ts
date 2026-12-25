/**
 * Teksty zapytania z klocków (components/Blocks). Lista klocków to usługi
 * z `content/services.ts`.
 *
 * ⚠ Bez kwot — cennik nie jest publiczny (patrz content/pages/offer.ts).
 */

import type { Locale } from "@/lib/routes";

export type InquiryCopy = {
  /** Etykieta dostępności grupy klocków. */
  pitLabel: string;
  heading: string;
  empty: string;
  remove: string;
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
    pitLabel: "Usługi do wyboru",
    heading: "Potrzebuję",
    empty: "Wrzuć tu klocki. Możesz je przeciągnąć albo kliknąć.",
    remove: "Usuń",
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
    pitLabel: "Services to choose from",
    heading: "I need",
    empty: "Drop blocks here. Drag them or just click.",
    remove: "Remove",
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
