import { Funnel_Display, Funnel_Sans } from "next/font/google";

/* Pliki pobiera build i serwuje je nasza domena, przeglądarka nie łączy się
   z Google. */

export const display = Funnel_Display({
  subsets: ["latin", "latin-ext"],
  variable: "--font-funnel",
});

export const text = Funnel_Sans({
  subsets: ["latin", "latin-ext"],
  variable: "--font-funnel-text",
});
