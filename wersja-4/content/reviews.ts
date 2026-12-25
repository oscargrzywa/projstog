/**
 * Opinie klientów.
 *
 * ⚠ To są PRAWDZIWE opinie z wizytówki Google (ostatnio uzupełnione
 * 2026-12-19). Nazwiska i treść pochodzą od realnych osób.
 *
 * ZASADY:
 *  - Nie dopisywać, nie skracać i nie „poprawiać" cudzych słów.
 *  - Nie dodawać opinii, których nie ma w wizytówce.
 *  - Nigdy nie podpisywać anonimowo („klient z Rzeszowa") — opinia bez
 *    nazwiska jest bezwartościowa jako dowód i wygląda na zmyśloną.
 *  - Treść zostaje po polsku również w wersji angielskiej. Tłumaczenie cudzej
 *    wypowiedzi zmienia jej słowa; zamiast tego oznaczamy język oryginału.
 *
 * ⚠ Nie budować z tego `aggregateRating` w danych strukturalnych — Google
 * nie pokazuje gwiazdek dla opinii, którymi zarządza opisywany podmiot.
 * Gwiazdki mają działać w wizytówce, nie w naszym JSON-LD.
 */

export type Review = {
  name: string;
  stars: 1 | 2 | 3 | 4 | 5;
  /**
   * Treść 1:1 z Google, podzielona na kolejne wiadomości. Wolno wybrać tylko
   * miejsca podziału: `messages.join(" ")` musi dać oryginał. Ostatnia
   * wiadomość jest duża i zielona, więc niech kończy ją mocne zdanie.
   */
  messages: string[];
  /** Slug realizacji tego klienta — opinia pokazuje się też na jej stronie. */
  study?: string;
};

/** Stan wizytówki Google — przy dopisywaniu opinii zaktualizować oba pola. */
export const GOOGLE_RATING = { score: 5, count: 10 };

/* Kolejność = kolejność na stronie; pierwsze cztery widać od razu. */
export const REVIEWS: Review[] = [
  {
    name: "Adam Szelągowski",
    stars: 5,
    messages: [
      "Współpraca z Projstog w pełni zasługuje na 5 gwiazdek.",
      "Pan Oscar stworzył dla mnie nowoczesną ale za razem nieprzytłaczającą stronę internetową. Bezproblemowy kontakt, szybkie wdrażanie uwag i terminowość.",
      "Dostałem dokładnie taki produkt jakiego potrzebowałem i oczekiwałem.",
    ],
    study: "finanse-szelagowski",
  },
  {
    /* W Google podpisany „Szym Wil"; pełne nazwisko podał właściciel 2026-12-25. */
    name: "Szymon Wilk",
    stars: 5,
    messages: [
      "Jestem laikiem w temacie jeśli chodzi o budowanie stron internetowych, o ich wygląd i funkcjonalność, więc całość przedsięwzięcia leżała po stronie Oscara.",
      "Robota wykonana dobrze i jestem zadowolony :)",
    ],
  },
  {
    name: "Aleksandra",
    stars: 5,
    messages: [
      "Serdecznie polecam współpracę z Projstog.",
      "Strona internetowa z apartamentami na wynajem, którą stworzył, w pełni spełniła nasze oczekiwania. Jest nowoczesna i funkcjonalna.",
      "Kontakt był bezpośredni i bezproblemowy, a wszystkie ustalenia zostały zrealizowane terminowo.",
    ],
  },
  {
    name: "Michał Wałęga",
    stars: 5,
    messages: [
      "Współpraca z Panem Oscarem była super.",
      "Kontakt był bardzo dobry, Pan Oscar był konkretny i bardzo zaangażowany, zawsze służył pomocą i dawał różne pomysły na stronę.",
      "Moja decyzja o wyborze właśnie jego oferty była trafiona – strona została zrobiona szybciej niż zakładaliśmy (miało być 2–3 tygodnie, a była gotowa w niespełna dwa) i od razu można jej używać.",
      "Jestem bardzo zadowolony.",
    ],
  },
  {
    name: "Katarzyna Kołek-Radłowska",
    stars: 5,
    messages: [
      "Z pełnym przekonaniem polecam współpracę z biurem Projstog.",
      "Pan Oskar stworzył dla mnie stronę internetową, która jest nowoczesna, estetyczna i funkcjonalna. Kontakt z biurem był bezproblemowy i bardzo profesjonalny.",
      "Pan Oskar cierpliwie odpowiadał na każde moje pytanie.",
    ],
  },
  {
    name: "Agnieszka Flis",
    stars: 5,
    messages: [
      "Fachowa, profesjonalna pomoc. Duża wiedza i szeroki zakres działania. Spełnione oczekiwania.",
      "Bardzo dobry kontakt i pomoc w każdym temacie. Profesjonalne doradztwo.",
      "POLECAM",
    ],
  },
  {
    name: "Marta Ziółkowska",
    stars: 5,
    messages: [
      "Polecam współpracę z tą firmą.",
      "Jakość usług zdecydowanie spełniła moje oczekiwania.",
      "Profesjonalne i terminowe podejście do sprawy.",
    ],
  },
  {
    name: "Mateusz Małek",
    stars: 5,
    messages: [
      "Polecam.",
      "Osoba godna zaufania z ciekawymi pomysłami.",
    ],
  },
  {
    name: "Leśny Dwór",
    stars: 5,
    messages: [
      "Bardzo miła i konkretna współpraca, polecam jak najbardziej.",
    ],
  },
];
