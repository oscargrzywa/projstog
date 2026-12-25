# PROJSTOG, wersja 3 — „Klocki"

Odważna propozycja wyglądu, osobny projekt obok obecnej strony i `wersja-2/`.
Treści, SEO, adresy i API są te same co w głównym projekcie.

```bash
cd wersja-3
npm ci
npm run build && npx next start -p 4330
```

## Pomysł

Stronę składa się z klocków.

| Element | Plik | Co robi |
|---|---|---|
| Znak 3D | `components/Mark3D.tsx`, `mark-scene.ts` | `<P/>` powstaje z siatki, obraca się za kursorem, kliknięcie buduje go od nowa |
| Sceny realizacji | `components/Scenes.tsx` | pełny ekran na klienta, w jego kolorach; przewijanie w dół przesuwa sceny w bok |
| Klocki usług | `components/Blocks.tsx`, `pit.ts` | klient wrzuca usługi do dymka i wysyła zapytanie |

Kolory realizacji: `content/scene-colors.ts`. Pozostałe kolory: `app/globals.css`.

## Gdzie odchodzi od zasad z `CLAUDE.md`

Za zgodą właściciela tylko w tym folderze: jasne tło i nowa paleta, krój
Sofia Sans, nowa nawigacja, ruch sterowany przewijaniem. Logo bez zmian.

## Bez efektów też działa

- Treść jest w HTML-u z serwera, three.js i matter-js ładują się osobno i dopiero, gdy są potrzebne.
- Telefon i oszczędzanie danych: obraz zamiast 3D (`public/img/znak-3d.webp`), sceny jedna pod drugą.
- Ograniczony ruch: bez 3D, bez przesuwania scen i bez fizyki.
- Klocki to zwykłe przyciski, działają z klawiatury.
