import { Funnel_Display } from "next/font/google";

/* Jeden krój na całej stronie (życzenie właściciela 2026-12-25). Pliki pobiera
   build i serwuje je nasza domena, przeglądarka nie łączy się z Google. */
export const display = Funnel_Display({
  subsets: ["latin", "latin-ext"],
  variable: "--font-funnel",
});
