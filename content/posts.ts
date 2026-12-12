/**
 * Wpisy blogowe.
 *
 * ⚠ SLUGI SĄ WSPÓLNE DLA OBU JĘZYKÓW (patrz `switchLocale`). Wersja EN
 * czeka na decyzję o publikacji — na razie tylko PL.
 *
 * ⚠ `readingMinutes` zostaje 0 — realną wartość liczy `lib/cms/local.ts`.
 * ⚠ Bez kwot w tekstach (decyzja właściciela) — o cenie decydują czynniki.
 */

import type { Post } from "@/lib/cms/types";
import type { Locale } from "@/lib/routes";

const author = { name: "Oscar Grzywa", role: "PROJSTOG, Rzeszów / Mielec" };

const post = (
  p: Omit<Post, "readingMinutes" | "author" | "cover" | "updatedAt">
): Post => ({ ...p, author, readingMinutes: 0 });

export const POSTS: Record<Locale, Post[]> = {
  pl: [
    post({
      slug: "ile-kosztuje-strona-internetowa-rzeszow",
      title: "Ile kosztuje strona internetowa w Rzeszowie i od czego zależy cena",
      excerpt:
        "Cena strony zależy od kilku konkretnych rzeczy. Sprawdź, które z nich dotyczą Twojej firmy, zanim poprosisz o wycenę.",
      publishedAt: "2026-12-12",
      tags: ["cennik", "Rzeszów"],
      seo: {
        title: "Ile kosztuje strona internetowa w Rzeszowie? Od czego zależy cena",
        description:
          "Od czego zależy cena strony internetowej w Rzeszowie: zakres, liczba podstron, sklep, treści i opieka. Dowiedz się, co sprawdzić przed wyceną.",
      },
      body: [
        { type: "paragraph", text: "Pytanie „ile kosztuje strona” nie ma jednej odpowiedzi, bo dwie strony o tej samej nazwie potrafią się różnić pracą o kilkadziesiąt godzin. Poniżej masz czynniki, które realnie zmieniają wycenę, żebyś mógł je ocenić jeszcze przed rozmową z wykonawcą." },
        { type: "heading", level: 2, text: "Zakres: wizytówka, strona firmowa czy sklep" },
        { type: "paragraph", text: "Jednostronicowa wizytówka z ofertą i formularzem to najmniejszy zakres. Rozbudowana strona firmowa z podstronami usług wymaga więcej projektowania i treści. Sklep dochodzi do tego z katalogiem produktów, płatnościami i dostawą." },
        { type: "heading", level: 2, text: "Projekt i treści" },
        { type: "list", ordered: false, items: ["czy masz gotowe teksty, czy ma je napisać wykonawca,", "czy potrzebujesz zdjęć, grafik i logo,", "czy projekt ma być zrobiony od zera, czy na bazie gotowego układu."] },
        { type: "heading", level: 2, text: "Funkcje dodatkowe" },
        { type: "paragraph", text: "Rezerwacje, kalkulatory, integracje z CRM, wersja w drugim języku albo automatyzacje to osobne elementy pracy. Każdy z nich zwiększa zakres, ale też często zwraca się pierwszymi klientami." },
        { type: "heading", level: 2, text: "Pozycjonowanie i opieka po starcie" },
        { type: "paragraph", text: "Strona przygotowana pod Google (tytuły, opisy, dane firmy, szybkość) kosztuje mniej, gdy robisz to od początku, niż gdy poprawiasz ją po fakcie. Do tego dochodzi hosting, aktualizacje i wsparcie." },
        { type: "callout", text: "Dobra wycena ma rozpisany zakres, termin i cenę przed startem. Jeśli ktoś podaje kwotę bez pytania o Twoją firmę, najpewniej wycenia coś innego niż potrzebujesz." },
        { type: "heading", level: 2, text: "Jak dostać wycenę, którą da się porównać" },
        { type: "paragraph", text: "Opisz swoją firmę, to, co sprzedajesz, i ilu klientów chcesz zdobywać. Poproś o wycenę z podziałem na zakres. Wtedy porównujesz oferty rzecz po rzeczy, a nie same sumy." },
      ],
    }),
    post({
      slug: "jak-wybrac-wykonawce-strony-na-podkarpaciu",
      title: "Jak wybrać wykonawcę strony internetowej na Podkarpaciu",
      excerpt:
        "Agencja, freelancer czy firma z drugiego końca Polski? Siedem pytań, które pokażą, z kim naprawdę będziesz pracować.",
      publishedAt: "2026-12-12",
      tags: ["wybór wykonawcy", "Podkarpacie"],
      seo: {
        title: "Jak wybrać wykonawcę strony internetowej na Podkarpaciu",
        description:
          "Jak ocenić wykonawcę strony: realizacje, jeden kontakt, jawny zakres i terminy, własność domeny. Praktyczna lista pytań dla firm z Podkarpacia.",
      },
      body: [
        { type: "paragraph", text: "Dobry wykonawca strony to nie ten z najładniejszym portfolio, tylko ten, który rozumie, jak Twoja firma zdobywa klientów. Oto pytania, które pomagają to sprawdzić." },
        { type: "heading", level: 2, text: "Pytania przed podpisaniem umowy" },
        { type: "list", ordered: true, items: ["Czy mogę zobaczyć działające strony klientów i porozmawiać z nimi?", "Kto będzie realizował projekt i z kim będę się kontaktować na co dzień?", "Czy zakres, termin i cena są spisane przed startem?", "Na kogo będzie zarejestrowana domena i hosting?", "Czy dostanę dostęp do wszystkich kodów i kont po zakończeniu?", "Jak wygląda opieka po starcie i ile trwa reakcja na zgłoszenie?", "Czy strona będzie przygotowana pod Google od początku?"] },
        { type: "heading", level: 2, text: "Czy wykonawca z regionu to zaleta" },
        { type: "paragraph", text: "Spotkanie na żywo, znajomość lokalnego rynku i szybki kontakt to realne plusy. Nie zastąpią jednak jakości pracy, więc ocenę zaczynaj od realizacji, a miejsce siedziby traktuj jako dodatek." },
        { type: "callout", text: "Zwróć uwagę na wykonawców, którzy nie chcą odpowiedzieć na pytania o własność domeny i kodu. To częsty powód problemów przy zmianie dostawcy." },
      ],
    }),
    post({
      slug: "seo-lokalne-dla-firm-z-rzeszowa",
      title: "SEO lokalne dla firmy z Rzeszowa: od czego zacząć",
      excerpt:
        "Wizytówka Google, spójne dane firmy i strona, która mówi, gdzie działasz. Trzy rzeczy, które dają największy efekt.",
      publishedAt: "2026-12-12",
      tags: ["SEO lokalne", "Rzeszów"],
      seo: {
        title: "SEO lokalne dla firmy z Rzeszowa: od czego zacząć",
        description:
          "Jak pojawić się w wynikach lokalnych w Rzeszowie: wizytówka Google, spójne dane NAP, opinie i treść strony. Plan na pierwsze tygodnie.",
      },
      body: [
        { type: "paragraph", text: "Gdy ktoś wpisuje „fryzjer Rzeszów” albo „księgowa Rzeszów”, Google pokazuje mapę z kilkoma firmami, a pod nią zwykłe wyniki. To dwa osobne rankingi i każdy wymaga innych działań." },
        { type: "heading", level: 2, text: "1. Wizytówka w Google Moja Firma" },
        { type: "paragraph", text: "Uzupełnij kategorie, opis, zdjęcia i usługi. Adres musi być prawdziwy, bo wizytówki z fikcyjnym adresem są zawieszane." },
        { type: "heading", level: 2, text: "2. Spójne dane firmy" },
        { type: "paragraph", text: "Nazwa, adres i telefon mają wyglądać identycznie na stronie, w wizytówce i w katalogach firm. Rozbieżność choćby w formacie numeru osłabia sygnał." },
        { type: "heading", level: 2, text: "3. Opinie od prawdziwych klientów" },
        { type: "paragraph", text: "Proś o opinie wszystkich klientów, nie tylko zadowolonych. Selekcjonowanie, kto trafia do Google, jest zabronione regulaminem." },
        { type: "heading", level: 2, text: "4. Strona, która mówi, czym się zajmujesz i gdzie" },
        { type: "paragraph", text: "Osobne podstrony usług, adres i mapa, realizacje i odpowiedzi na pytania klientów. Bez wyliczania dziesiątek miejscowości, bo Google traktuje to jako upychanie słów kluczowych." },
      ],
    }),
    post({
      slug: "czy-sklep-internetowy-sie-oplaca",
      title: "Czy sklep internetowy się opłaca? Pytania, które warto zadać przed startem",
      excerpt:
        "Sklep to nie tylko strona z koszykiem. Sprawdź, co musisz mieć policzone, zanim zaczniesz sprzedawać online.",
      publishedAt: "2026-12-12",
      tags: ["sklep internetowy"],
      seo: {
        title: "Czy sklep internetowy się opłaca? Pytania przed startem",
        description:
          "Zanim założysz sklep internetowy, policz marżę, dostawę, zwroty i obsługę. Lista pytań, które pomagają ocenić opłacalność sprzedaży online.",
      },
      body: [
        { type: "paragraph", text: "Sklep internetowy opłaca się wtedy, gdy po odliczeniu kosztów zostaje marża, a Ty masz plan, skąd przyjdą klienci. Platforma jest tu najłatwiejszą częścią." },
        { type: "heading", level: 2, text: "Co policzyć" },
        { type: "list", ordered: false, items: ["marżę na produkcie po odjęciu prowizji, dostawy i zwrotów,", "koszt pozyskania klienta z reklamy i z Google,", "czas na pakowanie, obsługę zamówień i reklamacji,", "wymogi prawne: regulamin, polityka prywatności, prawo odstąpienia."] },
        { type: "heading", level: 2, text: "Kiedy lepiej zacząć od strony" },
        { type: "paragraph", text: "Jeśli sprzedajesz usługi albo pojedyncze produkty na zamówienie, wystarczy strona z formularzem i płatnością. Sklep z katalogiem ma sens, gdy masz wiele pozycji i powtarzalne zamówienia." },
      ],
    }),
    post({
      slug: "strona-na-wordpress-czy-next-js",
      title: "WordPress czy Next.js: na czym zbudować stronę firmową",
      excerpt:
        "Obie technologie działają. Różnią się tym, kto będzie edytował treści i jak szybko ma się ładować strona.",
      publishedAt: "2026-12-12",
      tags: ["technologie"],
      seo: {
        title: "WordPress czy Next.js: na czym zbudować stronę firmową",
        description:
          "Porównanie WordPressa i Next.js dla firm: edycja treści, szybkość, bezpieczeństwo i utrzymanie. Podpowiadamy, co wybrać w Twojej sytuacji.",
      },
      body: [
        { type: "paragraph", text: "WordPress daje wygodną edycję treści i ogromny wybór wtyczek. Next.js daje bardzo szybkie strony i pełną swobodę w projekcie. Wybór zależy od tego, jak Twoja firma będzie ze stroną pracować." },
        { type: "heading", level: 2, text: "Kiedy WordPress" },
        { type: "list", ordered: false, items: ["sam często zmieniasz teksty i dodajesz wpisy,", "potrzebujesz sklepu na WooCommerce,", "chcesz gotowych wtyczek bez programowania."] },
        { type: "heading", level: 2, text: "Kiedy Next.js" },
        { type: "list", ordered: false, items: ["zależy Ci na maksymalnej szybkości i wynikach w Google,", "strona ma niestandardowe funkcje albo animacje,", "chcesz mniej aktualizacji i mniej luk bezpieczeństwa."] },
        { type: "callout", text: "Dobry wykonawca poleci to, co pasuje do Twojej firmy, a nie to, co sam robi najchętniej. Zapytaj o uzasadnienie wyboru." },
      ],
    }),
  ],
  en: [],
};
