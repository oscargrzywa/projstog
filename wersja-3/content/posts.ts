/**
 * Wpisy blogowe.
 *
 * Lista jest PUSTA — właściciel usunął wszystkie wpisy (2026-12-19). Dopóki
 * tak jest, `/blog` przekierowuje na stronę główną, a link do bloga znika
 * z menu, stopki i sitemapy. Po dodaniu pierwszego wpisu wszystko wraca samo.
 *
 * ⚠ SLUGI SĄ WSPÓLNE DLA OBU JĘZYKÓW (patrz `switchLocale`). Wersja EN
 * czeka na decyzję o publikacji — na razie tylko PL.
 *
 * ⚠ `readingMinutes` zostaje 0 — realną wartość liczy `lib/cms/local.ts`.
 * ⚠ Bez kwot w tekstach (decyzja właściciela) — o cenie decydują czynniki.
 */

import type { Post } from "@/lib/cms/types";
import type { Locale } from "@/lib/routes";

export const POSTS: Record<Locale, Post[]> = {
  pl: [],
  en: [],
};
