import type { NextConfig } from "next";

import { POSTS } from "./content/posts";

const STRONY = "/oferta/strony-i-sklepy";
const AI = "/oferta/sztuczna-inteligencja";
const WIDOCZNOSC = "/oferta/marketing-i-widocznosc";

/** Usunięte wpisy prowadzą do usługi, o której były — nie na stronę główną,
    bo przekierowanie bez związku z treścią Google traktuje jak 404. */
const REMOVED_POSTS: Record<string, string> = {
  "ile-kosztuje-strona-internetowa-rzeszow": STRONY,
  "ile-kosztuje-strona-internetowa-dla-malej-firmy": STRONY,
  "jak-wybrac-wykonawce-strony-na-podkarpaciu": STRONY,
  "strona-na-wordpress-czy-next-js": STRONY,
  "wordpress-czy-strona-pisana-od-zera": STRONY,
  "czy-sklep-internetowy-sie-oplaca": STRONY,
  "dostepnosc-cyfrowa-eaa-strona-firmowa": STRONY,
  "ile-kosztuje-automatyzacja-procesow-w-malej-firmie": AI,
  "ile-kosztuje-chatbot-ai-dla-malej-firmy": AI,
  "seo-lokalne-dla-firm-z-rzeszowa": WIDOCZNOSC,
  "wizytowka-google-moja-firma-jak-ja-ustawic": WIDOCZNOSC,
};

/** Każdy adres, który kiedyś istniał, a dziś go nie ma. */
const MOVED: [source: string, destination: string][] = [
  /* „O mnie" — usunięta 2026-12-19. */
  ["/o-mnie", "/"],
  ["/en/about", "/en"],

  /* Podstrony miast — usunięte 2026-09-29. */
  ["/strony-internetowe/:miasto*", STRONY],
  ["/en/web-design/:miasto*", "/en/services/websites-and-stores"],

  /* Realizacje zdjęte ze strony. */
  ["/realizacje/:slug(luksusowy-ogrod|kasza-ubezpieczenia)", "/realizacje"],
  ["/en/work/:slug(luksusowy-ogrod|kasza-ubezpieczenia)", "/en/work"],

  /* Wpisy blogowe — usunięte 2026-12-19. Slug, który wróci do
     content/posts.ts, sam wypada z listy. */
  ...Object.entries(REMOVED_POSTS)
    .filter(([slug]) => !POSTS.pl.some((post) => post.slug === slug))
    .map(([slug, to]): [string, string] => [`/blog/${slug}`, to]),

  /* Pusty blog. Znika samo po dodaniu pierwszego wpisu. */
  ...(POSTS.pl.length === 0 ? [["/blog/:slug*", "/"] as [string, string]] : []),
  ...(POSTS.en.length === 0 ? [["/en/blog/:slug*", "/en"] as [string, string]] : []),
];

const nextConfig: NextConfig = {
  /* Osobny projekt w repo z drugim package-lock wyżej. */
  turbopack: { root: import.meta.dirname },
  /* 301 na życzenie właściciela; `permanent: true` dałoby 308. */
  async redirects() {
    return MOVED.map(([source, destination]) => ({ source, destination, statusCode: 301 as const }));
  },
  experimental: {
    /* Adresy przepisuje proxy.ts, więc zgadywanie trasy z linku trafia w `/[lang]`
       i kończy się prefetchem z 404. Bez tego router pyta serwer. */
    optimisticRouting: false,
    // Własna strona 404 dla adresów spoza tras — root layout jest pod
    // dynamicznym `[lang]`, więc zwykły not-found.tsx ich nie łapie.
    // Plik: app/global-not-found.tsx.
    globalNotFound: true,
  },
};

export default nextConfig;
