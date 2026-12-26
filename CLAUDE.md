# PROJSTOG 2.0

Rekonstrukcja strony **projstog.pl** — z one-pagera na profesjonalną stronę
wielostronicową, nastawioną przede wszystkim na **pozycjonowanie lokalne**.

---

## Struktura katalogów — ZASADA NADRZĘDNA

```
projstog_2.0/            <- root repo git, TUTAJ powstaje nowy projekt
├── old_projstog/        <- ARCHIWUM, tylko do odczytu
│   └── my-app/          <- stara strona (Next.js 16, one-pager)
└── <nowy projekt>
```

**`old_projstog/` jest folderem roboczym z wizualizacją starej strony.
NIE modyfikować niczego w środku — ma zostać dokładnie tak, jak było.**
Służy wyłącznie jako referencja: treści, komponenty, style, assety do przeniesienia.

Wszystkie nowe pliki powstają w `projstog_2.0/`.

## Repozytorium

- remote: `https://github.com/oscargrzywa/projstog.git`, branch `main`
- git root: `projstog_2.0/` (przeniesiony z `old_projstog/my-app` w commicie `2537d16`)

**Workflow: commitować i pushować na bieżąco** — po każdej samodzielnej całości
(`git add` → `git commit` z opisową wiadomością → `git push origin main`).
Nie czekać z commitem do końca sesji, nie pytać za każdym razem o zgodę.

**Produkcja (od 2026-12-26):** `www.projstog.pl` to projekt `projstog` na Vercelu,
Root Directory = **`wersja-4`**. Każdy push na `main` sam wdraża się na produkcję.
Pliki w korzeniu repo (`app/`, `components/`...) to poprzednia wersja strony.

**Lighthouse: 100 w każdej kategorii, telefon i komputer** (życzenie właściciela
2026-12-26). Żeby nie zepsuć: style tylko przez `wersja-4/app/site.css` (jeden plik),
grafika startuje przez `components/stage/start.ts`, nic ciężkiego przy starcie
(np. `Intl.*`, pomiary układu w `useEffect`), nagłówki bez przeskakiwania poziomów.

Repo jest **publiczne** — nigdy nie commitować sekretów. Root `.gitignore`
blokuje `.env*`, `node_modules/`, buildy i artefakty `.playwright-mcp/`.

---

## Firma

**PROJSTOG** — jednoosobowa firma **Oscara Grzywy**.

| | |
|---|---|
| Działanie | **Rzeszów / Mielec**, woj. podkarpackie — firma działa w Rzeszowie, właściciel mieszka w Mielcu. **W widocznej treści nie pisać nazw miast** (patrz niżej) |
| Adres (CEIDG) | ul. Jana i Jędrzeja Śniadeckich 20D/7, 35-006 Rzeszów |
| Firma (CEIDG) | PROJSTOG Oscar Grzywa · NIP 8172228348 · REGON 545844575 |
| E-mail | biuro@projstog.pl |
| Telefon | +48 730 771 568 |
| Social | IG `@oscargrzywa`, LinkedIn, YouTube `@projstog` (wizytówka). **Bez Facebooka** — decyzja właściciela 2026-11-05 |

**Nie podawać daty rozpoczęcia działalności** (decyzja właściciela) — ani
w treści, ani w JSON-LD (`foundingDate`).

Pozycjonowanie: **„NIE AGENCJA. CZŁOWIEK Z PODKARPACIA."** — jeden kontakt, bez
account managerów, jasna cena. Tagline z brand-concept: **„Strony, które zarabiają."**

Usługi: strony WWW (one page, firmowe, sklepy WooCommerce, blogi), automatyzacje
AI (Make/n8n/OpenAI), chatboty, CRM, aplikacje Next.js, Google Moja Firma /
lokalne SEO, social media, copywriting, hosting i wsparcie.

---

## Cel przebudowy

1. **Gruntowna rekonstrukcja** — nie refaktor starej strony, tylko projekt od nowa.
2. **Wielostronicowość** — realne route'y zamiast kotwic `#hash`.
3. **Nowoczesny klimat** połączony z **mocną pozycją na rynku lokalnym**.
   Estetyka ma być współczesna, ale nie kosztem SEO — treść musi być
   renderowana serwerowo i indeksowalna.
4. **Cel biznesowy wprost od właściciela:** strona ma wygrywać z lokalną
   konkurencją w całej okolicy — lepszą stroną i lepszym SEO.

### Decyzje architektoniczne (ustalone)

| Obszar | Decyzja |
|---|---|
| Zasięg | Siedziba Rzeszów / Mielec, **obsługa: cała Polska** (`areaServed` = Country), **bez podstron miast** |
| Oferta | Produkt wiodący „Profit Site" + 4 kategorie usług |
| Języki | PL bez prefiksu + EN pod `/en/...`, `hreflang`, serwerowo |
| Wizualia | Restart — zostaje tylko paleta i logo z brand-concept |
| Blog | Kod gotowy, **wpisy usunięte** decyzją właściciela 2026-12-19. Pusty blog przekierowuje (301) na główną i znika z menu, stopki i sitemapy; wraca sam po dodaniu wpisu w `content/posts.ts` |

### Mapa route'ów

```
/                                   strona główna
/oferta                             4 kategorie (wersja-4: bez Profit Site)
/oferta/strony-i-sklepy
/oferta/sztuczna-inteligencja
/oferta/marketing-i-widocznosc
/oferta/opieka-i-wsparcie
/realizacje            /realizacje/[slug]
/blog                  /blog/[slug]
/kontakt   /polityka-prywatnosci
```

Routing i18n: drzewo pod `app/[lang]/`, foldery mają **polskie slugi**,
publiczne angielskie URL-e mapuje `proxy.ts` (w Next 16 middleware nazywa się
**proxy**). PL jest przepisywany (rewrite) na `/pl/...` bez zmiany paska adresu.

### Pozycjonowanie lokalne — priorytet nr 1

Stara strona miała pod to zerowe fundamenty. Nowa musi mieć:

- Server Components dla treści (stara strona miała `"use client"` na `page.tsx` —
  to główny dług SEO, nie powtarzać tego błędu)
- `metadataBase`, `openGraph`, `alternates.canonical` + `alternates.languages`
- `sitemap.ts` i `robots.ts` (stary `robots.txt` obiecywał sitemapę, której nie było)
- **JSON-LD `LocalBusiness`** z adresem, telefonem, `areaServed` — **bez godzin
  pracy** (właściciel nie podaje ich na stronie, decyzja 2026-10-09)
- spójność NAP (nazwa, adres, telefon) z wizytówką Google Moja Firma

### Podstrony miast — usunięte

Podstrony lokalizacyjne (`/strony-internetowe/[miasto]`, hub
`/strony-internetowe`, `content/cities.ts`) zostały **usunięte decyzją
właściciela 2026-09-29**. Lokalne SEO = **Rzeszów / Mielec** (decyzja
2026-10-09), ale od 2026-12-19 **tylko dla Google**: w JSON-LD `LocalBusiness` adres z CEIDG
(Rzeszów) + wizytówka Google Moja Firma. Dane firmy (NAP, NIP, REGON) żyją
w `content/site.ts` (`SITE`).

Priorytet właściciela od 2026-11-05: **widoczność w Rzeszowie, ale klient
docelowy to cała Polska**. Decyzja z 2026-12-19: **Rzeszów nie pojawia się
w widocznej treści** („po co taka informacja"). Zostaje w `title` i `description`,
w JSON-LD oraz w adresie firmy (stopka, /kontakt, polityka prywatności).
Kanoniczna domena to `https://www.projstog.pl` (apex przekierowuje 308 na `www`).

## Realizacje (portfolio)

Siedem w `content/case-studies.ts`: skalniak24.pl, uszczelkipodkladki.com.pl,
saunomors.pl, finanseszelagowski.pl, apartsea.pl, mojagruzja.pl, landrew.pl.
Kolejne dodaje właściciel. Każda ma `kind` (`katalog` / `firmowa` /
`rezerwacje`) — po nim filtruje /realizacje.

Obraz: **jeden nieruchomy kadr** 1424×890 w `public/img/portfolio/<slug>-kadr.jpg`,
zrobiony z żywej strony klienta bez banerów cookies i wyskakujących okien.
**Bez ramek przeglądarki, zrzutów całej strony i przewijanych podglądów** —
właściciel odrzucił je 2026-12-19.

---

## Design system (z `docs/brand-concept.md`)

```
--bg-primary   #060807   obsydian, tło główne
--bg-card      #0e130e
--green-mid    #1B9D17   Signal Green — kolor bazowy
--green-bright #34E12E   Voltage — akcenty „live"
--text-bone    #ECE7DD   Bone
--text-muted   #6b8068
```

Typografia wg brand-concept: **Clash Display / Satoshi / Space Mono**.
Uwaga: stara strona używała Geist — czyli **nie zgadzała się z własnym specem**.

**Logo (od 2026-12-19):** znacznik kodu `<P/>` z P jako dymkiem czatu + napis
`projstog_`. W kodzie `components/Logo.tsx`, pliki w `public/brand/`. Stary znak
„rising-stack / stóg" wycofany — nie wracać do niego.

**Podstrona „O mnie" usunięta** (decyzja właściciela 2026-12-19), `/o-mnie`
i `/en/about` przekierowują na stronę główną.

**Przekierowania:** każdy usunięty adres dostaje **301** w `next.config.ts`
(lista `MOVED`) na stronę o tym samym temacie, nie hurtem na główną.

Rytm 4px, radii 10/16px.
Strona jest **wyłącznie ciemna** — brak trybu jasnego.

### Zasady od przebudowy 2026-12-19

Uwaga właściciela: strona miała „za dużo efektów" i „wyglądała jak AI".
Priorytet to przejrzystość, mało tekstu i spójność.

**Trzy klocki, z których składa się każda strona:**

1. `components/Section.tsx` — nagłówek + opcjonalny link, jeden układ i odstępy.
   Do tego `PageHero.tsx` (okruszki, tytuł, jedno zdanie) i `CtaBand.tsx`
   (wszędzie ten sam tekst, słownik `t.cta`).
2. `.bubble` — dymek, kształt P z logo. **Tylko tam, gdzie ktoś mówi:**
   kość = pytamy my (konfigurator `Inquiry.tsx`, `CtaBand.tsx`), zieleń =
   mówi klient (`Reviews.tsx`, potwierdzenie wysłania).
3. `WorkTile.tsx` — nieruchomy kadr strony klienta, nazwa, branża.

Strona główna: hero z konfiguratorem, pas realizacji (`WorkStrip`), opinie
jako rozmowa (koncepcja zaakceptowana: lista klientów + wiadomości, ostatnia zielona), oferta wielkimi wierszami (`OfferRows`), CTA.

**Kolor:** pełne płaszczyzny kości i Voltage na czerni, bez poświat i gradientów.
Przyciski w treści `.btn` (na jasnym tle `.btn--ink`).

**Ruch** (po pierwszej wersji właściciel chciał „żeby trochę więcej się działo"
i „miało jajca", ale bez wyglądu AI). Każdy efekt wynika z działania klienta
albo z dymka, animuje wyłącznie transform/opacity i ma wersję bez ruchu:

- jeden hover w całej stronie: `.fill` (kolor wlewa się od dołu jak w przycisku
  nawigacji) dla przycisków i wierszy, `.line` (rysowane podkreślenie) dla linków,
- konfigurator: odpowiedź przelatuje do góry jak wysłana wiadomość, kropki
  „piszą", przychodzi następne pytanie,
- dymki wyskakują z ogonka (`--ease-spring`), CTA rośnie przy wjeździe na ekran,
- pas realizacji jedzie w bok z przewijaniem (CSS scroll-driven, zero JS),
- kadr realizacji powiększa się na podstronę (`CaseImage`, ViewTransition),
- filtr przestawia kafle, logo „pisze" po najechaniu.

Nie dodawać: pojawiania się sekcji od dołu, poświat, ziarna, własnego kursora,
smooth-scrolla, paralaksy, chipów technologii, nadtytułów wersalikami,
`backdrop-filter` (wyjątek: przezroczysta kapsuła nawigacji, na życzenie
właściciela). W `wersja-4` smooth-scroll (Lenis) jest na życzenie właściciela
z 2026-12-26.

**Nawigacja** podoba się właścicielowi — nie przebudowywać.

**Teksty:** strona główna ok. 350 słów (było 1241). Jedno zdanie zamiast akapitu.

**Konfigurator** (`content/pages/inquiry.ts`) zastępuje formularz kontaktowy:
potrzeba → szczegół → termin → kontakt. Wystarczy telefon **albo** e-mail;
walidacja w `app/api/contact/route.ts`.

**Opinie** (`content/reviews.ts`) przepisane z Google 1:1. `GOOGLE_RATING`
aktualizować ręcznie razem z nimi.

## Czego NIE powtarzać ze starej strony

- `"use client"` na stronach z treścią — zabija SEO
- **scroll-jacking** (`ServicesSection` przechwytywał `wheel`, `ProcessSection`
  miał `400vh` i był ukryty na mobile) — szkodzi UX i dostępności
- 842 linie globalnego CSS-u z `!important` nadpisującym inline style
- kolory wpisane na sztywno setki razy zamiast tokenów
- i18n trzymane wyłącznie w stanie React (brak URL, brak `hreflang`,
  `<html lang>` zawsze `pl`) — przy multipage wymaga decyzji: `/[locale]` albo rezygnacja z EN
- martwy kod: nieużywane stałe i ikony zalegające po refaktorach

---

## Wnioski z badania rynku (wrzesień 2026)

### Gdzie jest przewaga

**Cała konkurencja rankująca na Podkarpaciu siedzi poza regionem.** Firmy
powtarzające się w TOP10 dla wielu miast mają siedziby w Sochaczewie, Pile,
Czechowicach-Dziedzicach, Krakowie i na Podlasiu. Większość to farmy podstron
lokalizacyjnych — jedna z nich ma szacunkowo 1800–2300 podstron miejskich
z identycznym cennikiem i FAQ.

**Korekta dla samego Rzeszowa (sprawdzone w Google 2026-11-05):** powyższe NIE
dotyczy frazy „strony internetowe Rzeszów". Tam TOP Local Packa to firmy z adresem
w Rzeszowie (Ayoti 90 opinii, Zdzislowicz 52, MJ Grafik 17). Nie pisać na stronie,
że „prawie nikt z góry wyników nie ma tu siedziby" — klient sprawdzi to w 10 sekund.

Z tego wynikają cztery przewagi do wyeksponowania:

1. **Realny adres w Rzeszowie** (CEIDG) — nie do skopiowania przez farmy. Eksponować
   wysoko, nie w stopce.
2. **Jawny cennik** — większość konkurencji cen nie podaje.
3. **Case studies z konkretami** — lokalni konkurenci pokazują wyłącznie
   logotypy bez żadnych danych.
4. **Poprawne polskie nazwy miast** — konkurencja myli Głogów Małopolski
   z dolnośląskim, Sokołów Małopolski z Podlaskim, Tyczyn z Tychami,
   a jedna strona ma URL `/polancu/` zamiast Połańca.

### Twarde zasady SEO — wynikają z dokumentacji Google

| Zasada | Powód |
|---|---|
| **Żadnego bloku „obsługujemy także: [lista miast]"** | Google wymienia to wprost w polityce keyword stuffing |
| **Nigdy `PostalAddress` z adresem firmy na stronie innego miasta** | Wprowadzanie w błąd, ryzyko ręcznej kary |
| **`LocalBusiness` + `Organization`, nie `ProfessionalService`** | schema.org wycofało ten typ |
| **Bez `aggregateRating` na własnej stronie** | Google nie pokazuje gwiazdek dla opinii kontrolowanych przez opisywany podmiot |
| **Bez `nosnippet` i `max-snippet:0`** | Wykluczają z AI Overviews |
| **Nie blokować `GPTBot` / `ClaudeBot` / `Google-Extended`** | To dziś realny kanał pozyskiwania klientów |
| **`lastModified` w sitemapie tylko prawdziwe** | Fałszywe daty podważają zaufanie do całej sitemapy |
| **Pominąć `priority` i `changefreq`** | Google ich nie używa |

### Czego NIE robić

- **Wirtualne biuro** dla wejścia do Local Packa innego miasta — wprost
  zakazane w regulaminie Google Moja Firma, grozi zawieszeniem wizytówki.
- **Review gating** (filtrowanie: zadowolony → Google, niezadowolony →
  formularz) — zakazane. Od kwietnia 2026 zakazane jest też proszenie
  o wymienienie konkretnej osoby z imienia i stawianie pracownikom limitów opinii.
- **Pakiety „100 katalogów"** — martwe domeny generujące rozjazdy NAP.
  Wystarczy 6 miejsc zrobionych porządnie, z identycznym formatem danych.
- **`llms.txt` jako priorytet** — Google go nie używa i potwierdziło to wprost.

### Realistyczne oczekiwania

Są **dwa osobne rankingi**: wyniki **organiczne** i **Local Pack / Mapy**.
W Local Packu bez adresu w danym mieście realnie się nie wejdzie; tam gramy
o Rzeszów (adres z CEIDG) i Mielec (podstron innych miast nie prowadzimy).
Mylenie tych dwóch rzeczy to źródło rozczarowań.

### Otwarta rekomendacja: wersja EN

Badanie sugeruje **odłożenie publikacji EN** — przy rynku podkarpackim
podwaja pracę przy każdej treści i rozprasza wysiłek. Architektura i18n jest
już gotowa i nic nie kosztuje, więc decyzja dotyczy wyłącznie momentu
publikacji. Do ustalenia z właścicielem.

## Praca

- **Subagenci** — używać tam, gdzie realnie pomagają: równoległe niezależne
  zadania, szerokie przeszukiwanie kodu, research. Nie forsować przy prostych zmianach.
- **Next.js** — `old_projstog/my-app/AGENTS.md` ostrzega: „This is NOT the Next.js
  you know". Przy nowej wersji Next czytać docs z `node_modules/next/dist/docs/`
  zamiast polegać na pamięci.
- **Język odpowiedzi do użytkownika: polski.**
- **Oszczędzać tokeny, ale nigdy kosztem jakości.** Krótkie odpowiedzi bez
  powtarzania stanu, czytanie tylko potrzebnych fragmentów plików, celowana
  weryfikacja zamiast serii zrzutów, krótkie prompty dla subagentów.
  Tnie się gadanie i zbędne kroki — nie staranność, testy ani poziom designu.
- **Copywriting do klienta, nie o Oscarze.** Każdy tekst mówi, co klient
  dostanie i zyska („Twoja firma", „dostajesz"). Zero samochwalstwa.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
