# PROJSTOG, wersja 4 — „Kino"

Propozycja wyglądu, osobny projekt obok obecnej strony oraz `wersja-2/`
i `wersja-3/`. Treści, SEO, adresy i API są te same co w głównym projekcie.

```bash
cd wersja-4
npm ci
npm run build && npx next start -p 4340
```

## Pomysł

Cała strona to jedno ujęcie. Za treścią stoi scena 3D ze szklanym `<P/>`.
Kamera przelatuje przez znak do realizacji, a światło przyjmuje kolor klienta.

| Element | Plik |
|---|---|
| Scena: znak, światło, ekrany realizacji | `components/stage/scene.ts`, `mark.ts` |
| Kiedy scena się włącza | `components/Stage.tsx` |
| Pierwsze ujęcie i przelot | `components/Hero.tsx` |
| Realizacje | `components/Cinema.tsx`, `lib/reel.ts` |
| Wybór usług i zapytanie | `components/Picker.tsx` |
| Opinie | `components/Reviews.tsx`, `Voices.tsx` |
| Przykłady przy usługach i ich animacje | `content/demos.ts`, `components/ServiceDemo.tsx`, `demo-timelines.ts` |
| Hover przycisków: `.fill` w `app/globals.css`, pozycja kursora | `components/ButtonLight.tsx` |
| Dane do faktury | `components/CompanyCard.tsx` |
| Szkło: panele, ramy kadrów, opcje, blask przycisków | `app/glass.css` |
| Prawdziwe załamanie światła w panelach (ze sceną 3D) | `components/stage/lens.ts` |
| Numer telefonu, który „wybiera się" po najechaniu | `components/PhoneLink.tsx` |
| Mapa: rysunek ulic, a po kliknięciu wizytówka Google | `components/CompanyMap.tsx`, `public/img/mapa.svg` |
| Płynne przewijanie kółkiem (Lenis) | `components/SmoothScroll.tsx` |
| Profit Site z kalendarzem 14 dni, tylko strona główna | `components/Profit.tsx` |
| Załamanie obrazu na brzegu menu | `components/NavLens.tsx` |
| Tło: ścieżki układu z impulsami | `components/stage/circuit.ts`, `Circuit.tsx` |

Scena czyta wszystko z DOM-u: `[data-mark]` to miejsce na znak, `[data-tint]`
to kolor światła. Światło nowej realizacji dopisuje się w
`content/scene-colors.ts`, inaczej świeci kolorem marki.

Szkło w panelach ma w WebGL kształt i położenie z DOM-u: wystarczy klasa `.glass`
albo `.glass-pane`. Klik w realizację wysyła `stage:open`, a ekran ze sceny
ląduje na `[data-kadr]` podstrony.

## Bez 3D też działa

Telefon, oszczędzanie danych, ograniczony ruch i brak WebGL dostają te same
treści z obrazami. Kadr zastępczy: `public/img/kadr-otwarcie.webp`.
Realizacje przesuwa się tam palcem w bok.

Tło telefonu ma kolor z `data-light` sekcji. Barwy obszarów oferty są
w `content/scene-colors.ts` (`AREA_LIGHT`), realizacja świeci kolorem klienta.
`Circuit.tsx` dokłada ścieżki w WebGL, a sam kolor jest w CSS (`--light`),
więc działa też bez WebGL.
Tekst jest w HTML-u z serwera, three.js ładuje się osobno.

## Gdzie odchodzi od zasad z `CLAUDE.md`

Tylko w tym folderze: scena 3D, ruch sterowany przewijaniem, płynne
przewijanie, jeden krój Funnel Display, chłodniejsza czerń. Logo i nawigacja bez zmian.
