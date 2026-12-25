import { Sofia_Sans, Sofia_Sans_Extra_Condensed } from "next/font/google";

/* Jedna rodzina w dwóch skrajnych szerokościach. Pliki pobiera build
   i serwuje je nasza domena, więc przeglądarka nie łączy się z Google. */

export const display = Sofia_Sans_Extra_Condensed({
  subsets: ["latin", "latin-ext"],
  weight: "900",
  variable: "--font-tall",
});

export const text = Sofia_Sans({
  subsets: ["latin", "latin-ext"],
  variable: "--font-text",
});
