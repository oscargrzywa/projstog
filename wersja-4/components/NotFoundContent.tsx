import Link from "next/link";

import { DEFAULT_LOCALE, publicPath } from "@/lib/routes";
import { getDictionary } from "@/content/dictionary";

/**
 * Treść strony 404 — wspólna dla `app/[lang]/not-found.tsx` (wywołania
 * notFound() w podstronach) i `app/global-not-found.tsx` (adresy, które
 * nie pasują do żadnej trasy).
 *
 * ⚠ Żaden z tych plików nie dostaje parametrów trasy, więc nie zna `lang`.
 * Używamy języka domyślnego (polski) — to język rynku docelowego, a strona
 * i tak służy głównie do zawrócenia użytkownika.
 */
export function NotFoundContent() {
  const t = getDictionary(DEFAULT_LOCALE);

  return (
    <div className="mx-auto flex max-w-3xl flex-col items-start px-5 py-24 lg:py-32">
            <h1 className="max-w-[18ch] text-6xl">Tej strony tu nie ma.</h1>
      <p className="mt-5 max-w-[50ch] leading-relaxed text-lichen">
        Adres mógł się zmienić albo zawiera literówkę. Poniżej najkrótsza
        droga do tego, czego prawdopodobnie szukasz.
      </p>

      <div className="mt-9 flex flex-wrap gap-3">
        <Link
          href={publicPath(DEFAULT_LOCALE)}
          className="btn fill"
        >
          {t.common.backToHome}
        </Link>
        <Link
          href={publicPath(DEFAULT_LOCALE, ["oferta"])}
          className="btn btn--line fill"
        >
          {t.nav.offer}
        </Link>
        <Link
          href={publicPath(DEFAULT_LOCALE, ["kontakt"])}
          className="btn btn--line fill"
        >
          {t.nav.contact}
        </Link>
      </div>
    </div>
  );
}
