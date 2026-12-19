import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Usunięta podstrona „O mnie" (decyzja właściciela 2026-12-19). */
  async redirects() {
    return [
      { source: "/o-mnie", destination: "/", permanent: true },
      { source: "/en/about", destination: "/en", permanent: true },
    ];
  },
  experimental: {
    // Własna strona 404 dla adresów spoza tras — root layout jest pod
    // dynamicznym `[lang]`, więc zwykły not-found.tsx ich nie łapie.
    // Plik: app/global-not-found.tsx.
    globalNotFound: true,
  },
};

export default nextConfig;
