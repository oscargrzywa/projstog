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
| Załamanie obrazu na brzegu menu | `components/NavLens.tsx` |
| Tło: ścieżki układu z impulsami | `components/stage/circuit.ts`, `Circuit.tsx` |

Scena czyta wszystko z DOM-u: `[data-mark]` to miejsce na znak, `[data-tint]`
to kolor światła. Światło nowej realizacji dopisuje się w
`content/scene-colors.ts`, inaczej świeci kolorem marki.

## Bez 3D też działa

Telefon, oszczędzanie danych, ograniczony ruch i brak WebGL dostają te same
treści z obrazami. Kadr zastępczy: `public/img/kadr-otwarcie.webp`.
Tekst jest w HTML-u z serwera, three.js ładuje się osobno.

## Gdzie odchodzi od zasad z `CLAUDE.md`

Tylko w tym folderze: scena 3D, ruch sterowany przewijaniem, jeden krój Funnel
Display, chłodniejsza czerń. Logo i nawigacja bez zmian.
