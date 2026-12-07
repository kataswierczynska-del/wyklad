/* Ćwiczenie „Umowa zlecenia na filmy dla kawiarni”. Moduł wspólny dla strony samodzielnej i aplikacji Wykład na żywo.
   Ten plik zawiera treść umowy, warianty do negocjacji i obsługę ekranu. Komentarze, scenariusze i punkty są w umowa-klucz.js.
   window.UmowaReels.mount(element, opcje) rysuje ćwiczenie. Opis opcji jest przy funkcji mount. */
(function () {
  "use strict";
  var WERSJA = 2;
  var LIMIT_ZMIAN = 6, LIMIT_FLAG = 4;

  /* ---------- warianty do negocjacji: t nazwa, d indeks propozycji Kawiarni, o brzmienia */
  var P = {
    osobiste: { t: "Kto wykonuje zlecenie", d: 0, o: [
      "osobiście, przy czym może powierzyć wykonanie montażu osobie trzeciej, za której działania odpowiada jak za własne",
      "osobiście",
      "osobiście albo przez zastępcę, o którym niezwłocznie zawiadomi Kawiarnię"] },
    ai: { t: "Narzędzia AI", d: 0, o: [
      "może korzystać z dostępnych narzędzi, w tym z narzędzi generatywnej sztucznej inteligencji, i oświadcza, że przysługują mu autorskie prawa majątkowe do całości filmów",
      "może korzystać z narzędzi sztucznej inteligencji, a o każdym ich użyciu do tworzenia treści filmu, a nie tylko do czynności technicznych, takich jak napisy, poprawa dźwięku i kadrowanie, informuje Kawiarnię",
      "nie korzysta z narzędzi generatywnej sztucznej inteligencji",
      "może korzystać z narzędzi sztucznej inteligencji, jeżeli ich regulaminy pozwalają na użytek komercyjny, i odpowiada za to, że wygenerowane elementy nie naruszają praw osób trzecich"] },
    platnosc: { t: "Termin zapłaty", d: 0, o: [
      "za każdy miesiąc w terminie 14 dni od dnia przyjęcia ostatniego filmu z tego miesiąca",
      "za każdy miesiąc w terminie 14 dni od doręczenia rachunku wystawionego po przekazaniu ostatniego filmu z tego miesiąca",
      "łącznie za cały okres umowy, w terminie 30 dni od jej zakończenia",
      "za każdy miesiąc w terminie 14 dni od doręczenia rachunku, który Zleceniobiorca wystawia po przyjęciu wszystkich filmów z tego miesiąca i przekazaniu plików źródłowych"] },
    forma: { t: "Przeniesienie praw czy licencja", d: 0, o: [
      "przenosi na Kawiarnię autorskie prawa majątkowe do filmów",
      "udziela Kawiarni licencji wyłącznej na korzystanie z filmów",
      "udziela Kawiarni licencji na korzystanie z filmów"] },
    pola: { t: "Pola eksploatacji", d: 0, o: [
      "na wszystkich znanych w chwili zawarcia umowy polach eksploatacji, w szczególności w internecie",
      "w zakresie publikacji na profilach Kawiarni w serwisach Instagram i TikTok",
      "w zakresie utrwalania i zwielokrotniania techniką cyfrową, publicznego udostępniania w internecie w taki sposób, aby każdy mógł mieć do nich dostęp w miejscu i czasie przez siebie wybranym, oraz publicznego wyświetlania w lokalu Kawiarni",
      "w zakresie utrwalania i zwielokrotniania techniką cyfrową, publicznego udostępniania w internecie w taki sposób, aby każdy mógł mieć do nich dostęp w miejscu i czasie przez siebie wybranym, publicznego wyświetlania w lokalu Kawiarni, a także w materiałach drukowanych i w reklamie zewnętrznej, w tym na ekranach w przestrzeni publicznej"] },
    moment: { t: "Od kiedy działa przeniesienie albo licencja", d: 0, o: [
      "z chwilą przekazania Kawiarni pliku z filmem",
      "z chwilą przyjęcia filmu przez Kawiarnię",
      "z chwilą zapłaty wynagrodzenia za miesiąc, w którym film przekazano"] },
    zalezne: { t: "Zmiany w filmach", d: 0, o: [
      "może dostosowywać filmy do wymogów poszczególnych serwisów i kampanii, w tym zmieniać ich długość, napisy i ścieżkę dźwiękową, a także zlecać takie czynności innym osobom",
      "może zmieniać format i proporcje obrazu filmów oraz dodawać do nich napisy, a inne zmiany wymagają zgody Zleceniobiorcy",
      "może wprowadzać zmiany w filmach wyłącznie za zgodą Zleceniobiorcy"] },
    autorstwo: { t: "Oznaczenie autorstwa", d: 0, o: [
      "może publikować filmy pod własną marką, bez podawania nazwiska Zleceniobiorcy",
      "oznacza autora filmu w opisie publikacji, podając konto Zleceniobiorcy w serwisie",
      "oznacza autora filmu, jeżeli pozwalają na to warunki techniczne publikacji"] },
    portfolio: { t: "Portfolio", d: 0, o: [
      "może pokazywać fragmenty filmów, nie dłuższe niż 15 sekund, w swoim portfolio, za uprzednią zgodą Kawiarni",
      "może pokazywać filmy w swoim portfolio po ich opublikowaniu przez Kawiarnię",
      "może pokazywać filmy w swoim portfolio"] },
    kara: { t: "Kara za opóźnienie", d: 0, o: [
      "zapłaci karę umowną w wysokości 5% wynagrodzenia miesięcznego za każdy dzień opóźnienia w przekazaniu każdego filmu",
      "zapłaci karę umowną w wysokości 5% wynagrodzenia miesięcznego za każdy dzień opóźnienia w przekazaniu każdego filmu, łącznie nie więcej niż 25% wynagrodzenia za miesiąc, którego dotyczą opóźnione filmy",
      "odpowiada na zasadach ogólnych"] },
    wady: { t: "Film, który nie odpowiada umowie", d: 0, o: [
      "Kawiarnia może odmówić jego przyjęcia, a Zleceniobiorca przygotuje nowy film w terminie 3 dni",
      "Kawiarnia wskazuje, czym film odbiega od harmonogramu i wskazówek przekazanych przed nagraniem, a Zleceniobiorca usuwa te niezgodności w terminie 3 dni od ich wskazania",
      "Kawiarnia może obniżyć wynagrodzenie za ten film o kwotę odpowiadającą wadzie"] },
    wypowiedzenie: { t: "Wypowiedzenie", d: 0, o: [
      "Każda ze stron może wypowiedzieć umowę z zachowaniem dwutygodniowego okresu wypowiedzenia. W takim wypadku Zleceniobiorcy przysługuje wynagrodzenie za filmy przyjęte do dnia rozwiązania umowy",
      "Każda ze stron może wypowiedzieć umowę z zachowaniem miesięcznego okresu wypowiedzenia, ze skutkiem na koniec miesiąca kalendarzowego",
      "Żadna ze stron nie może wypowiedzieć umowy przed przekazaniem ostatniego filmu przewidzianego w harmonogramie, chyba że z ważnych powodów",
      "Do wypowiedzenia umowy stosuje się przepisy Kodeksu cywilnego o zleceniu"] }
  };
  /* kolejność do zapisu odpowiedzi w aplikacji; nie zmieniać bez podniesienia WERSJA */
  var PICK_IDS = ["osobiste", "ai", "platnosc", "forma", "pola", "moment", "zalezne", "autorstwo", "portfolio", "kara", "wady", "wypowiedzenie"];
  var FIX_IDS = ["przedmiot", "wskazowki", "gotowosc", "koszty", "przyjecie", "materialy", "kwota", "wszystko", "godziny", "wczesniejsze", "osobisteprawa", "gwarancja", "wizerunek", "poufnosc", "karaNDA", "konkurencja", "formaty", "straty", "rozwiazanie", "sprzet", "zaplataRozw", "pismo"];

  /* ---------- treść umowy: f zapis stały z flagą, x tekst, {id} miejsce do negocjacji */
  var UMOWA = [
    { h: "§ 1", t: "Przedmiot umowy", u: [
      { f: "przedmiot", x: "Zleceniobiorca w trzech kolejnych miesiącach kalendarzowych następujących po zawarciu umowy przygotowuje osiem krótkich filmów (Reels) miesięcznie o Kawiarni, jej ofercie i wydarzeniach, według harmonogramu uzgadnianego na początku każdego miesiąca, dalej „filmy”." },
      { f: "wskazowki", x: "Kawiarnia może wydawać Zleceniobiorcy wskazówki co do treści i sposobu wykonania filmów." },
      { f: "gotowosc", x: "Harmonogram może zostać uzupełniony o nagranie wydarzenia w lokalu Kawiarni, o którym Kawiarnia zawiadomi Zleceniobiorcę co najmniej 24 godziny wcześniej. Film z takiego wydarzenia zalicza się do liczby filmów, o której mowa w ust. 1." }] },
    { h: "§ 2", t: "Sposób wykonania", u: [
      { x: "Zleceniobiorca wykonuje zlecenie {osobiste}." },
      { x: "Przy nagrywaniu i montażu Zleceniobiorca {ai}." },
      { f: "koszty", x: "Wynagrodzenie, o którym mowa w § 3 ust. 1, obejmuje wszystkie koszty poniesione przez Zleceniobiorcę w związku z wykonaniem umowy." },
      { f: "przyjecie", x: "Przyjęcie filmu następuje przez jego publikację na profilu Kawiarni albo przez oświadczenie Kawiarni przesłane pocztą elektroniczną." },
      { f: "materialy", x: "Razem z filmem Zleceniobiorca przekazuje Kawiarni pliki źródłowe, w tym niewykorzystane ujęcia i projekt montażowy." }] },
    { h: "§ 3", t: "Wynagrodzenie", u: [
      { f: "kwota", x: "Za wykonanie zlecenia Zleceniobiorcy przysługuje wynagrodzenie 800 zł brutto za każdy miesiąc, łącznie 2400 zł brutto." },
      { x: "Wynagrodzenie jest płatne {platnosc}." },
      { f: "wszystko", x: "Wynagrodzenie, o którym mowa w ust. 1, obejmuje wynagrodzenie za korzystanie z filmów na każdym z pól eksploatacji, o których mowa w § 4." },
      { f: "godziny", x: "Zleceniobiorca potwierdza liczbę godzin wykonania zlecenia w zestawieniu przesyłanym Kawiarni pocztą elektroniczną na koniec każdego miesiąca." }] },
    { h: "§ 4", t: "Prawa autorskie", u: [
      { x: "Zleceniobiorca {forma} {pola}." },
      { x: "Skutek, o którym mowa w ust. 1, następuje {moment}." },
      { x: "Kawiarnia {zalezne}." },
      { x: "Kawiarnia {autorstwo}." },
      { x: "Zleceniobiorca {portfolio}." },
      { f: "wczesniejsze", x: "Zleceniobiorca może wykorzystywać w filmach elementy, które stworzył wcześniej, w szczególności własną czołówkę i oprawę graficzną. Postanowienia ust. 1 obejmują filmy w całości." },
      { f: "osobisteprawa", x: "Zleceniobiorca zobowiązuje się nie wykonywać autorskich praw osobistych do filmów w sposób, który utrudniałby Kawiarni korzystanie z nich." },
      { f: "gwarancja", x: "Zleceniobiorca oświadcza, że filmy nie naruszają praw osób trzecich, i zwalnia Kawiarnię z odpowiedzialności z tego tytułu." },
      { f: "wizerunek", x: "Kawiarnia uzyskuje zgody osób, które mają być widoczne w filmach, na rozpowszechnianie ich wizerunku. Zleceniobiorca może odmówić nagrania osoby, która takiej zgody nie wyraziła." }] },
    { h: "§ 5", t: "Poufność i konkurencja", u: [
      { f: "poufnosc", x: "Zleceniobiorca zachowuje w poufności informacje o Kawiarni, które nie są publicznie dostępne, w szczególności o planowanych promocjach i wydarzeniach, w czasie trwania umowy i przez rok po jej zakończeniu. Obowiązek nie dotyczy informacji, których ujawnienia wymagają przepisy prawa." },
      { f: "karaNDA", x: "Za naruszenie obowiązku, o którym mowa w ust. 1, Zleceniobiorca zapłaci karę umowną w wysokości trzykrotności wynagrodzenia miesięcznego. Zastrzeżenie kary nie wyłącza dochodzenia odszkodowania na zasadach ogólnych." },
      { f: "konkurencja", x: "Przez sześć miesięcy od zakończenia umowy Zleceniobiorca nie przygotowuje filmów promocyjnych dla innych kawiarni działających w Poznaniu." },
      { f: "formaty", x: "Zleceniobiorca nie wykorzystuje w pracy dla innych podmiotów koncepcji i formatów filmów opracowanych w ramach umowy." }] },
    { h: "§ 6", t: "Odpowiedzialność", u: [
      { x: "W razie opóźnienia w przekazaniu filmu Zleceniobiorca {kara}." },
      { x: "Jeżeli film nie odpowiada umowie, {wady}." },
      { f: "straty", x: "Zleceniobiorca odpowiada za szkodę wynikłą z opóźnienia w przekazaniu filmu, chyba że opóźnienie jest skutkiem siły wyższej." },
      { f: "rozwiazanie", x: "W razie naruszenia przez Zleceniobiorcę postanowień umowy Kawiarnia może rozwiązać umowę ze skutkiem natychmiastowym." },
      { f: "sprzet", x: "Kawiarnia odpowiada za szkody wyrządzone Zleceniobiorcy w związku z nagraniami w lokalu, w szczególności za uszkodzenie jego sprzętu przez gości lub personel." },
      { f: "zaplataRozw", x: "Zleceniobiorca może rozwiązać umowę ze skutkiem natychmiastowym, jeżeli Kawiarnia opóźnia się z zapłatą wynagrodzenia o ponad 14 dni." }] },
    { h: "§ 7", t: "Wypowiedzenie", u: [
      { x: "{wypowiedzenie}." }] },
    { h: "§ 8", t: "Postanowienia końcowe", u: [
      { f: "pismo", x: "Wszelkie zmiany umowy wymagają formy pisemnej pod rygorem nieważności." },
      { x: "W sprawach nieuregulowanych stosuje się przepisy Kodeksu cywilnego i ustawy o prawie autorskim i prawach pokrewnych." }] }
  ];

  /* ---------- wersja angielska: te same identyfikatory i kolejność wariantów co w P i UMOWA */
  var EN = {
    P: {
      osobiste: { t: "Who performs the work", o: [
        "in person, but may entrust the editing to a third party, for whose actions the Contractor is liable as for their own",
        "in person",
        "in person or through a substitute, of whom the Contractor promptly notifies the Café"] },
      ai: { t: "AI tools", o: [
        "may use any available tools, including generative artificial intelligence tools, and represents that they hold the economic copyright to the films in their entirety",
        "may use artificial intelligence tools and informs the Café of every use of them to create film content, not only for technical tasks such as subtitles, sound correction and framing",
        "does not use generative artificial intelligence tools",
        "may use artificial intelligence tools if their terms of service allow commercial use, and is liable for ensuring that generated elements do not infringe the rights of third parties"] },
      platnosc: { t: "Payment date", o: [
        "for each month within 14 days of the acceptance of the last film of that month",
        "for each month within 14 days of delivery of a bill issued after the last film of that month has been handed over",
        "in a single sum for the whole term of the contract, within 30 days of its end",
        "for each month within 14 days of delivery of a bill, which the Contractor issues after all films of that month have been accepted and the source files have been handed over"] },
      forma: { t: "Transfer of rights or licence", o: [
        "transfers to the Café the economic copyright to the films",
        "grants the Café an exclusive licence to use the films",
        "grants the Café a licence to use the films"] },
      pola: { t: "Fields of exploitation", o: [
        "in all fields of exploitation known at the time the contract is concluded, in particular on the internet",
        "for publication on the Café's Instagram and TikTok profiles",
        "for recording and reproduction by digital technology, making available to the public on the internet in such a way that anyone can access them at a place and time of their choosing, and public display on the Café's premises",
        "for recording and reproduction by digital technology, making available to the public on the internet in such a way that anyone can access them at a place and time of their choosing, public display on the Café's premises, as well as in printed materials and outdoor advertising, including screens in public spaces"] },
      moment: { t: "When the transfer or licence takes effect", o: [
        "when the film file is handed over to the Café",
        "when the Café accepts the film",
        "when the fee for the month in which the film was handed over is paid"] },
      zalezne: { t: "Changes to the films", o: [
        "may adapt the films to the requirements of individual platforms and campaigns, including changing their length, subtitles and soundtrack, and may commission others to do so",
        "may change the format and aspect ratio of the films and add subtitles, while other changes require the Contractor's consent",
        "may make changes to the films only with the Contractor's consent"] },
      autorstwo: { t: "Attribution", o: [
        "may publish the films under its own brand, without naming the Contractor",
        "credits the author in the description of each post, tagging the Contractor's account on the platform",
        "credits the author where the technical conditions of publication allow"] },
      portfolio: { t: "Portfolio", o: [
        "may show excerpts of the films, no longer than 15 seconds, in their portfolio with the Café's prior consent",
        "may show the films in their portfolio after the Café has published them",
        "may show the films in their portfolio"] },
      kara: { t: "Penalty for delay", o: [
        "pays a contractual penalty of 5% of the monthly fee for each day of delay in handing over each film",
        "pays a contractual penalty of 5% of the monthly fee for each day of delay in handing over each film, up to a total of 25% of the fee for the month to which the delayed films relate",
        "is liable under the general rules"] },
      wady: { t: "A film that does not conform to the contract", o: [
        "the Café may refuse to accept it, and the Contractor prepares a new film within 3 days",
        "the Café indicates how the film departs from the schedule and the instructions given before filming, and the Contractor removes those discrepancies within 3 days of being notified",
        "the Café may reduce the fee for that film by an amount corresponding to the defect"] },
      wypowiedzenie: { t: "Termination", o: [
        "Either party may terminate the contract with two weeks' notice. In that case the Contractor is entitled to the fee for films accepted by the date the contract ends",
        "Either party may terminate the contract with one month's notice, effective at the end of a calendar month",
        "Neither party may terminate the contract before the last film in the schedule has been handed over, unless for good cause",
        "Termination is governed by the provisions of the Polish Civil Code on mandate contracts"] }
    },
    UMOWA: [
      { h: "§ 1", t: "Subject matter", u: [
        { f: "przedmiot", x: "In the three consecutive calendar months following the conclusion of the contract, the Contractor prepares eight short films (Reels) a month about the Café, its offer and its events, according to a schedule agreed at the beginning of each month (the “films”)." },
        { f: "wskazowki", x: "The Café may give the Contractor instructions on the content of the films and the way they are made." },
        { f: "gotowosc", x: "The schedule may be supplemented with filming an event at the Café's premises, of which the Café notifies the Contractor at least 24 hours in advance. A film of such an event counts towards the number of films referred to in section 1." }] },
      { h: "§ 2", t: "Performance", u: [
        { x: "The Contractor performs the work {osobiste}." },
        { x: "When filming and editing, the Contractor {ai}." },
        { f: "koszty", x: "The fee referred to in § 3(1) covers all costs incurred by the Contractor in connection with performing the contract." },
        { f: "przyjecie", x: "A film is accepted when the Café publishes it on its profile or when the Café makes a statement to that effect by email." },
        { f: "materialy", x: "Together with each film, the Contractor hands over to the Café the source files, including unused footage and the editing project." }] },
      { h: "§ 3", t: "Fee", u: [
        { f: "kwota", x: "For performing the work, the Contractor is entitled to a fee of PLN 800 gross per month, PLN 2,400 gross in total." },
        { x: "The fee is payable {platnosc}." },
        { f: "wszystko", x: "The fee referred to in section 1 includes remuneration for the use of the films in each of the fields of exploitation referred to in § 4." },
        { f: "godziny", x: "The Contractor confirms the number of hours worked in a summary sent to the Café by email at the end of each month." }] },
      { h: "§ 4", t: "Copyright", u: [
        { x: "The Contractor {forma} {pola}." },
        { x: "The effect referred to in section 1 occurs {moment}." },
        { x: "The Café {zalezne}." },
        { x: "The Café {autorstwo}." },
        { x: "The Contractor {portfolio}." },
        { f: "wczesniejsze", x: "The Contractor may use in the films elements they created earlier, in particular their own intro and graphic design. Section 1 covers the films in their entirety." },
        { f: "osobisteprawa", x: "The Contractor undertakes not to exercise their moral rights in the films in a way that would hinder the Café's use of them." },
        { f: "gwarancja", x: "The Contractor represents that the films do not infringe the rights of third parties and holds the Café harmless in this respect." },
        { f: "wizerunek", x: "The Café obtains the consent of persons who are to appear in the films to the dissemination of their image. The Contractor may refuse to film a person who has not given such consent." }] },
      { h: "§ 5", t: "Confidentiality and non-competition", u: [
        { f: "poufnosc", x: "The Contractor keeps confidential the information about the Café that is not publicly available, in particular about planned promotions and events, during the term of the contract and for one year after it ends. This obligation does not apply to information whose disclosure is required by law." },
        { f: "karaNDA", x: "For a breach of the obligation referred to in section 1, the Contractor pays a contractual penalty equal to three times the monthly fee. The penalty does not preclude claiming damages under the general rules." },
        { f: "konkurencja", x: "For six months after the contract ends, the Contractor does not prepare promotional films for other cafés operating in Poznań." },
        { f: "formaty", x: "The Contractor does not use, in work for others, the concepts and formats of films developed under the contract." }] },
      { h: "§ 6", t: "Liability", u: [
        { x: "In the event of delay in handing over a film, the Contractor {kara}." },
        { x: "If a film does not conform to the contract, {wady}." },
        { f: "straty", x: "The Contractor is liable for damage resulting from delay in handing over a film, unless the delay is caused by force majeure." },
        { f: "rozwiazanie", x: "If the Contractor breaches the contract, the Café may terminate it with immediate effect." },
        { f: "sprzet", x: "The Café is liable for damage caused to the Contractor in connection with filming on its premises, in particular for damage to the Contractor's equipment caused by guests or staff." },
        { f: "zaplataRozw", x: "The Contractor may terminate the contract with immediate effect if the Café is more than 14 days late in paying the fee." }] },
      { h: "§ 7", t: "Termination", u: [
        { x: "{wypowiedzenie}." }] },
      { h: "§ 8", t: "Final provisions", u: [
        { f: "pismo", x: "Any amendments to the contract must be made in writing, otherwise they are invalid." },
        { x: "Matters not regulated in the contract are governed by the Polish Civil Code and the Act on Copyright and Related Rights." }] }
    ]
  };

  /* ---------- napisy ekranu w obu językach */
  var T = {
    pl: {
      tytul: "Umowa zlecenia na filmy dla kawiarni",
      neg: ", fragment do negocjacji",
      lim: function (n) { return "Kawiarnia przyjęła już " + n + " zmian. Żeby zmienić ten zapis, trzeba przywrócić jej propozycję w innym miejscu."; },
      tag: "propozycja Kawiarni",
      naglowek: "UMOWA ZLECENIA",
      sub: "Projekt przygotowany przez Kawiarnię. Strony umowy są fikcyjne, a umowa powstała na potrzeby ćwiczenia.",
      strony: "zawarta w Poznaniu pomiędzy spółką prowadzącą kawiarnię w Poznaniu, dalej „Kawiarnią”, a osobą studiującą, dalej „Zleceniobiorcą”.",
      flagaPrzy: "Flaga przy ",
      why: "Dlaczego ten zapis niepokoi? Notatka zostaje tylko w tej przeglądarce.",
      podpisy: ["Kawiarnia", "Zleceniobiorca"],
      intro1: function (z) { return "Kawiarnia przesłała Zleceniobiorcy projekt umowy. Fragmenty podkreślone linią przerywaną to propozycje Kawiarni, które można negocjować. Po kliknięciu fragment się rozwija i pokazuje inne możliwe brzmienia. Kawiarnia przyjmie najwyżej " + z + " zmian."; },
      intro2: function (f) { return "Pozostałe zapisy Kawiarnia uznaje za stałe. W rozmowie da się poruszyć najwyżej " + f + " z nich, więc przy " + f + " zapisach, które najbardziej niepokoją Zleceniobiorcę, można postawić flagę i dopisać, dlaczego. Flaga jest przy każdym zapisie stałym, na prawym marginesie."; },
      introApp: "Zmiany i flagi, które poprawiają położenie Zleceniobiorcy, dają punkty do jego bilansu. Zmiana, która pogarsza jego położenie, odejmuje punkty. Umowę wysyła się raz. Bilans i podsumowanie pojawią się, gdy prowadząca pokaże wyniki.",
      introSam: "Przycisk „Zapisz” pokazuje, co z tej wersji umowy wynika dla obu stron, jak umowa zadziała w kilku sytuacjach i co oznaczają zapisy stałe.",
      introPrawo: "",
      legenda: ["propozycja Kawiarni", "zmienione brzmienie", "flaga przy zapisie stałym"],
      stan: function (z, lz, f, lf) { return "Zmiany " + z + "/" + lz + " · Flagi " + f + "/" + lf; },
      licznikZm: function (n, l) { return ["Zmiany", n + " z " + l, "do wykorzystania " + (l - n)]; },
      licznikFl: function (n, l) { return ["Flagi", n + " z " + l, "do wykorzystania " + (l - n)]; },
      brakZm: "Nie ma jeszcze zmian ani flag.",
      badge: "zmienione", idzDo: "Przejdź do ", ariaLista: "Zmienione zapisy i zapisy z flagą",
      reset: "Przywróć pierwotny", resetQ: "Na pewno przywrócić?", zapisz: "Zapisz", pokaz: function (n) { return "Pokaż zmienione (" + n + ")"; }, ukryj: "Ukryj zmienione",
      wyslijQ: "Po wysłaniu nie będzie można niczego zmienić.", wroc: "Wróć", wyslij: "Wyślij", wysylanie: "Wysyłanie…", wyslijUmowe: "Wyślij umowę",
      limOtw: function (n) { return "Kawiarnia przyjęła już " + n + " zmian. Ten zapis można zmienić po przywróceniu propozycji Kawiarni w innym miejscu."; },
      limWyb: function (n) { return "Kawiarnia przyjęła już " + n + " zmian."; },
      wszystkieZm: "Wykorzystano wszystkie zmiany.",
      limFl: function (n) { return "Wykorzystano " + n + " flagi. Żeby oznaczyć ten zapis, trzeba zdjąć flagę z innego."; },
      przywrocono: "Przywrócono projekt Kawiarni.",
      wysylanieMsg: "Wysyłanie umowy…",
      wyslana: "Umowa wysłana. Bilans i podsumowanie pojawią się, gdy prowadząca pokaże wyniki.",
      blad: "Nie udało się wysłać umowy. Sprawdź internet i spróbuj jeszcze raz.",
      zamkZap: "Wysyłanie zamknięte. Umowa jest zapisana.",
      zamkNie: "Wysyłanie zamknięte. Ta umowa nie została wysłana.",
      nieWyslana: "Ta umowa nie została wysłana, więc nie ma bilansu. Poniżej projekt umowy, a komentarze są w podsumowaniu grupy na wykładzie.",
      niepelne: "Zapis tej umowy jest niepełny, więc nie ma bilansu. Warto zgłosić to prowadzącej.",
      wczytywanie: "Wczytywanie podsumowania…",
      bladKlucza: "Nie udało się wczytać podsumowania. Odśwież stronę.",
      doUmowy: "Wróć do umowy",
      ariaBar: "Stan umowy i zapis", ariaRes: "Podsumowanie", ariaJezyk: "Język / Language"
    },
    en: {
      tytul: "Mandate contract for café videos",
      neg: ", negotiable term",
      lim: function (n) { return "The Café has already agreed to " + n + " changes. To change this term, restore the Café's proposal somewhere else."; },
      tag: "Café's proposal",
      naglowek: "MANDATE CONTRACT (UMOWA ZLECENIA)",
      sub: "Draft prepared by the Café. The parties are fictitious and the contract was written for this exercise.",
      strony: "concluded in Poznań between a company running a café in Poznań (the “Café”) and a student (the “Contractor”).",
      flagaPrzy: "Flag at ",
      why: "Why is this term a concern? The note stays only in this browser.",
      podpisy: ["The Café", "The Contractor"],
      intro1: function (z) { return "The Café has sent the Contractor a draft contract. Passages underlined with a dashed line are the Café's proposals, which can be negotiated. Click a passage to see other possible wordings. The Café will accept at most " + z + " changes."; },
      intro2: function (f) { return "The Café treats the remaining terms as fixed. Only " + f + " of them can be raised in the negotiation, so the Contractor can put a flag on the " + f + " terms that concern them most and note why. Each fixed term has a flag in the right margin."; },
      introApp: "Changes and flags that improve the Contractor's position add points to their score. A change that makes their position worse takes points away. The contract can be sent only once. The score and the summary appear when the lecturer shows the results.",
      introSam: "The “Save” button shows what this version of the contract means for both parties, how it would work in several situations and what the fixed terms mean.",
      introPrawo: "The contract is governed by Polish law, and the comments describe Polish rules.",
      legenda: ["Café's proposal", "changed wording", "flag at a fixed term"],
      stan: function (z, lz, f, lf) { return "Changes " + z + "/" + lz + " · Flags " + f + "/" + lf; },
      licznikZm: function (n, l) { return ["Changes", n + " of " + l, (l - n) + " left"]; },
      licznikFl: function (n, l) { return ["Flags", n + " of " + l, (l - n) + " left"]; },
      brakZm: "No changes or flags yet.",
      badge: "changed", idzDo: "Go to ", ariaLista: "Changed terms and flagged terms",
      reset: "Restore original", resetQ: "Restore the original?", zapisz: "Save", pokaz: function (n) { return "Show changed (" + n + ")"; }, ukryj: "Hide changed",
      wyslijQ: "After sending, nothing can be changed.", wroc: "Back", wyslij: "Send", wysylanie: "Sending…", wyslijUmowe: "Send contract",
      limOtw: function (n) { return "The Café has already agreed to " + n + " changes. This term can be changed after restoring the Café's proposal somewhere else."; },
      limWyb: function (n) { return "The Café has already agreed to " + n + " changes."; },
      wszystkieZm: "All changes used.",
      limFl: function (n) { return "All " + n + " flags used. To flag this term, remove a flag from another one."; },
      przywrocono: "The Café's draft has been restored.",
      wysylanieMsg: "Sending the contract…",
      wyslana: "Contract sent. The score and the summary will appear when the lecturer shows the results.",
      blad: "The contract could not be sent. Check your connection and try again.",
      zamkZap: "Sending is closed. The contract has been saved.",
      zamkNie: "Sending is closed. This contract was not sent.",
      nieWyslana: "This contract was not sent, so there is no score. The draft is shown below, and the comments are in the group summary at the lecture.",
      niepelne: "The record of this contract is incomplete, so there is no score. Please tell the lecturer.",
      wczytywanie: "Loading the summary…",
      bladKlucza: "The summary could not be loaded. Refresh the page.",
      doUmowy: "Back to the contract",
      ariaBar: "Contract status and sending", ariaRes: "Summary", ariaJezyk: "Język / Language"
    }
  };

  /* ---------- odwołania do paragrafów, liczone z treści, osobno dla każdego języka */
  var REF = { pl: {}, en: {} };
  [["pl", UMOWA], ["en", EN.UMOWA]].forEach(function (L) {
    L[1].forEach(function (s) {
      s.u.forEach(function (u, i) {
        var r = s.h + (s.u.length > 1 ? (L[0] === "en" ? "(" + (i + 1) + ")" : " ust. " + (i + 1)) : "");
        if (u.f) REF[L[0]][u.f] = r;
        (u.x.match(/\{(\w+)\}/g) || []).forEach(function (m) { REF[L[0]][m.slice(1, -1)] = r; });
      });
    });
  });
  function ref(id, lang) { return REF[lang === "en" ? "en" : "pl"][id] || id; }
  function refs(t, lang) { return String(t).replace(/\{@(\w+)\}/g, function (m, id) { return ref(id, lang); }); }

  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var lc = function (t) { return t.charAt(0).toLowerCase() + t.slice(1); };
  var store = {
    get: function (k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  /* ---------- kodowanie odpowiedzi dla aplikacji: dwie listy liczb, każda najwyżej 12 pozycji */
  function doOdpowiedzi(S, FL) {
    return {
      wybory: PICK_IDS.map(function (id) { return S[id]; }),
      flagi: FIX_IDS.map(function (id, i) { return FL[id] ? i : -1; }).filter(function (i) { return i >= 0; })
    };
  }
  function zOdpowiedzi(wybory, flagi) {
    var S = {}, FL = {}, ok = Array.isArray(wybory) && wybory.length === PICK_IDS.length && Array.isArray(flagi);
    if (!Array.isArray(wybory)) wybory = [];
    if (!Array.isArray(flagi)) flagi = [];
    PICK_IDS.forEach(function (id, i) {
      var v = wybory && wybory[i];
      if (typeof v === "number" && v >= 0 && v < P[id].o.length && Math.floor(v) === v) S[id] = v; else { S[id] = P[id].d; ok = false; }
    });
    flagi.forEach(function (i) { if (typeof i === "number" && FIX_IDS[i] && !FL[FIX_IDS[i]]) FL[FIX_IDS[i]] = true; else ok = false; });
    var zm = PICK_IDS.filter(function (id) { return S[id] !== P[id].d; }).length, fl = Object.keys(FL).length;
    if (zm > LIMIT_ZMIAN || fl > LIMIT_FLAG) ok = false;
    return { S: S, FL: FL, poprawne: ok };
  }

  /* ---------- losowanie kolejności wariantów (ziarno z opcji albo zapisane w przeglądarce) */
  function rng(seed) { var h = 2166136261 >>> 0; for (var i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return function () { h ^= h << 13; h >>>= 0; h ^= h >> 17; h ^= h << 5; h >>>= 0; return (h % 100000) / 100000; }; }
  function kolejnosc(id, seed) { var r = rng(seed + ":" + id), a = P[id].o.map(function (o, i) { return i; }); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ---------- klucz (komentarze, scenariusze, punkty) z drugiego pliku, ładowany od razu albo dopiero przy wynikach */
  function klucz() { return window.UmowaReelsKlucz || null; }
  function wczytajKlucz(url, cb) {
    if (klucz()) return cb(klucz());
    if (!url) return cb(null);
    var s = document.createElement("script"); s.src = url; s.onload = function () { cb(klucz()); }; s.onerror = function () { cb(null); };
    document.head.appendChild(s);
  }

  function wynik(S, FL) {
    var K = klucz(); if (!K || !K.PT) return null;
    var zm = PICK_IDS.filter(function (id) { return S[id] !== P[id].d; }), fl = FIX_IDS.filter(function (id) { return FL[id]; });
    var pz = zm.reduce(function (a, id) { return a + K.PT[id][S[id]]; }, 0), pf = fl.reduce(function (a, id) { return a + (K.FW[id] || 0); }, 0);
    return { punkty: pz + pf, max: maksimum(), punktyZmiany: pz, punktyFlagi: pf, zmiany: zm.length, flagi: fl.length };
  }
  function maksimum() {
    var K = klucz(); if (!K || !K.PT) return null;
    var top = function (a, n) { return a.slice().sort(function (x, y) { return y - x; }).slice(0, n).reduce(function (x, y) { return x + y; }, 0); };
    return top(PICK_IDS.map(function (id) { return Math.max.apply(null, K.PT[id]); }), LIMIT_ZMIAN) + top(FIX_IDS.map(function (id) { return K.FW[id] || 0; }), LIMIT_FLAG);
  }
  /* statystyki dla panelu: lista par {wybory, flagi} z odpowiedzi studentów */
  function statystyki(lista) {
    if (!klucz() || !klucz().PT) return null;
    var pkt = [], zmCz = {}, flCz = {}, odrzucone = 0;
    PICK_IDS.forEach(function (id) { zmCz[id] = 0; }); FIX_IDS.forEach(function (id) { flCz[id] = 0; });
    (lista || []).forEach(function (x) {
      var o; try { o = zOdpowiedzi(x && x.wybory, x && x.flagi); } catch (er) { o = { poprawne: false }; }
      if (!o.poprawne) { odrzucone++; return; }
      var w = wynik(o.S, o.FL); if (!w) return; pkt.push(w.punkty);
      PICK_IDS.forEach(function (id) { if (o.S[id] !== P[id].d) zmCz[id]++; });
      FIX_IDS.forEach(function (id) { if (o.FL[id]) flCz[id]++; });
    });
    var s = pkt.slice().sort(function (a, b) { return a - b; }), n = s.length;
    var med = n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : null;
    var rozklad = {}; s.forEach(function (p) { rozklad[p] = (rozklad[p] || 0) + 1; });
    return { n: n, odrzucone: odrzucone, mediana: med, min: n ? s[0] : null, max: n ? s[n - 1] : null, maksimum: maksimum(), rozklad: rozklad, zmiany: zmCz, flagi: flCz };
  }

  /* ==========================================================
     mount(element, opcje)
     opcje.tryb        "samodzielny" (domyślnie) albo "aplikacja"
     opcje.etap        w aplikacji "otwarte", "zamkniete" albo "wyniki"
     opcje.klucz       klucz zapisu stanu w przeglądarce, w aplikacji z kodem sesji i identyfikatorem studenta
     opcje.ziarno      tekst do losowania kolejności wariantów, w aplikacji identyfikator studenta
     opcje.onWyslij    funkcja(odp) zwracająca Promise, odp = {wybory, flagi, wersja}
     opcje.wyslane     odpowiedź już zapisana w aplikacji {wybory, flagi}, jeśli jest
     opcje.grupa       w etapie "wyniki" {n, mediana, max, ranking:[{nick, punkty}]} do pokazania studentowi
     opcje.kluczUrl    adres umowa-klucz.js, ładowany w etapie "wyniki", jeśli nie ma go na stronie
     opcje.jasny       true wyłącza tryb ciemny (w aplikacji)
     ========================================================== */
  function mount(el, opcje) {
    var O = opcje || {}, APP = O.tryb === "aplikacja", ETAP = APP ? (O.etap || "otwarte") : "otwarte";
    var KEY = O.klucz || "umowa-reels-v" + WERSJA;
    var zap = store.get(KEY) || {};
    var seed = O.ziarno || zap.seed || String(Math.random()).slice(2);
    var S = {}, FL = {}, WHY = zap.WHY || {}, SENT = !!zap.SENT, BUSY = false, CONFIRM = false, LISTA = false;
    PICK_IDS.forEach(function (id) { S[id] = P[id].d; });
    var start = O.wyslane ? zOdpowiedzi(O.wyslane.wybory, O.wyslane.flagi) : (zap.S ? { S: zap.S, FL: zap.FL || {} } : null);
    var NIEPELNE = false;
    if (O.wyslane) { SENT = true; NIEPELNE = !start.poprawne; }
    var REG = window.__umowaWysylki = window.__umowaWysylki || {};
    var PENDING = !SENT && REG[KEY] ? REG[KEY] : null;
    if (start) {
      PICK_IDS.forEach(function (id) { var v = start.S[id]; if (typeof v === "number" && P[id].o[v] !== undefined && (v === P[id].d || nZm() < LIMIT_ZMIAN)) S[id] = v; });
      FIX_IDS.forEach(function (id) { if (start.FL && start.FL[id] && nFl() < LIMIT_FLAG) FL[id] = true; });
    }
    if (PENDING) { PICK_IDS.forEach(function (id) { S[id] = PENDING.S[id]; }); FL = {}; Object.keys(PENDING.FL).forEach(function (id) { FL[id] = true; }); }
    var LOCK = APP && (SENT || !!PENDING || ETAP !== "otwarte");
    var uid = "uk" + Math.floor(Math.random() * 1e6);
    var JKEY = "umowa-reels-jezyk";
    var LANG = O.jezyk || store.get(JKEY) || "pl"; if (LANG !== "en") LANG = "pl";
    var TT = T[LANG], UU = LANG === "en" ? EN.UMOWA : UMOWA;
    var PP = {}; PICK_IDS.forEach(function (id) { PP[id] = { t: (LANG === "en" ? EN.P : P)[id].t, o: (LANG === "en" ? EN.P : P)[id].o, d: P[id].d }; });
    var R = function (id) { return ref(id, LANG); };

    function nZm() { return PICK_IDS.filter(function (id) { return S[id] !== P[id].d; }).length; }
    function nFl() { return FIX_IDS.filter(function (id) { return FL[id]; }).length; }
    function save() { if (BUSY) return; store.set(KEY, { S: S, FL: FL, WHY: WHY, SENT: SENT, seed: seed, v: WERSJA }); }

    /* ---------- rysowanie */
    function pickHtml(id) {
      var d = PP[id];
      return '<span role="button" tabindex="' + (LOCK ? "-1" : "0") + '" class="uk-pk" id="' + uid + "-p-" + id + '" data-p="' + id + '" aria-expanded="false" aria-controls="' + uid + "-o-" + id + '" aria-describedby="' + uid + "-d-" + id + '"' + (LOCK ? ' aria-disabled="true"' : "") + ">" + esc(d.o[S[id]]) + "</span>" +
        '<span class="uk-sr" id="' + uid + "-d-" + id + '">' + esc(d.t) + esc(TT.neg) + "</span>" +
        '<span class="uk-badge" id="' + uid + "-b-" + id + '" hidden>' + esc(TT.badge) + "</span>";
    }
    function optsHtml(id) {
      var d = PP[id], ord = kolejnosc(id, seed);
      return '<div class="uk-opts" id="' + uid + "-o-" + id + '" role="radiogroup" aria-label="' + esc(d.t) + '" hidden>' +
        '<p class="uk-lim" id="' + uid + "-l-" + id + '" hidden>' + esc(TT.lim(LIMIT_ZMIAN)) + "</p>" +
        ord.map(function (i) { return '<button type="button" role="radio" tabindex="-1" aria-checked="false" data-p="' + id + '" data-i="' + i + '">' + esc(d.o[i]) + (i === d.d ? '<span class="uk-tag">' + esc(TT.tag) + "</span>" : "") + "</button>"; }).join("") + "</div>";
    }
    function umowaHtml() {
      var h = '<h2 class="uk-h2">' + esc(TT.naglowek) + '</h2><p class="uk-sub">' + esc(TT.sub) + "</p><p>" + esc(TT.strony) + "</p>";
      UU.forEach(function (s) {
        h += '<h3 class="uk-h3">' + s.h + "<small>" + esc(s.t) + "</small></h3>";
        s.u.forEach(function (u, i) {
          var n = s.u.length > 1 ? '<span class="uk-n">' + (i + 1) + ".</span>" : "";
          var picks = [];
          var x = esc(u.x).replace(/\{(\w+)\}/g, function (m, id) { picks.push(id); return pickHtml(id); });
          if (u.f) {
            var on = !!FL[u.f];
            h += '<div class="uk-cl' + (on ? " uk-flagged" : "") + '" data-f="' + u.f + '"><p>' + n + x + "</p>" +
              '<button type="button" class="uk-fl" aria-pressed="' + on + '" aria-label="' + esc(TT.flagaPrzy + R(u.f)) + '"' + (LOCK ? " disabled" : "") + ">" + FLAG + "</button>" +
              '<label class="uk-why"><span>' + esc(TT.why) + '</span><input type="text" value="' + esc(WHY[u.f] || "") + '"' + (LOCK ? " readonly" : "") + "></label></div>";
          } else {
            h += '<div class="uk-pl"><p>' + n + x + "</p></div>" + picks.map(optsHtml).join("");
          }
        });
      });
      return h + '<div class="uk-sign"><div>' + esc(TT.podpisy[0]) + "</div><div>" + esc(TT.podpisy[1]) + "</div></div>";
    }
    function introHtml() {
      var a = (O.tytul ? '<h1 class="uk-h1">' + esc(TT.tytul) + "</h1>" : "") +
        "<p>" + esc(TT.intro1(LIMIT_ZMIAN)) + "</p><p>" + esc(TT.intro2(LIMIT_FLAG)) + "</p><p>" + esc(APP ? TT.introApp : TT.introSam) + (TT.introPrawo ? " " + esc(TT.introPrawo) : "") + "</p>";
      return a + '<div class="uk-legend"><span><i class="uk-chip"></i>' + esc(TT.legenda[0]) + '</span><span><i class="uk-chip uk-ch"></i>' + esc(TT.legenda[1]) + "</span><span>" + FLAG.replace("<svg", '<svg width="18" height="18"') + esc(TT.legenda[2]) + "</span></div>";
    }
    var FLAG = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 21V4h11l-1.5 4L16 12H7v9z" fill="currentColor"/></svg>';
    var FL_PL = '<svg class="uk-flag" viewBox="0 0 16 10" aria-hidden="true" focusable="false"><rect width="16" height="5" fill="#fff"/><rect y="5" width="16" height="5" fill="#DC143C"/><rect x=".25" y=".25" width="15.5" height="9.5" fill="none" stroke="#8A8A84" stroke-width=".5"/></svg>';
    var FL_EN = '<svg class="uk-flag" viewBox="0 0 60 30" aria-hidden="true" focusable="false"><clipPath id="' + uid + '-c1"><path d="M0,0v30h60V0z"/></clipPath><clipPath id="' + uid + '-c2"><path d="M30,15h30v15zv15H0zH0V0zV0h30z"/></clipPath><g clip-path="url(#' + uid + '-c1)"><path d="M0,0v30h60V0z" fill="#012169"/><path d="M0,0L60,30M60,0L0,30" stroke="#fff" stroke-width="6"/><path d="M0,0L60,30M60,0L0,30" clip-path="url(#' + uid + '-c2)" stroke="#C8102E" stroke-width="4"/><path d="M30,0v30M0,15h60" stroke="#fff" stroke-width="10"/><path d="M30,0v30M0,15h60" stroke="#C8102E" stroke-width="6"/></g></svg>';
    function jezykHtml() {
      return '<div class="uk-lang" role="group" aria-label="' + esc(TT.ariaJezyk) + '">' +
        '<button type="button" data-lang="pl" lang="pl" aria-pressed="' + (LANG === "pl") + '">' + FL_PL + "Polski</button>" +
        '<button type="button" data-lang="en" lang="en" aria-pressed="' + (LANG === "en") + '">' + FL_EN + "English</button></div>";
    }

    el.innerHTML = '<div class="uk' + (O.jasny ? " uk-jasny" : "") + (LOCK ? " uk-locked" : "") + '" lang="' + LANG + '">' + jezykHtml() +
      '<div class="uk-intro">' + introHtml() + "</div>" +
      '<div class="uk-bar" role="region" aria-label="' + esc(TT.ariaBar) + '"><div class="uk-in"><div class="uk-st"></div><span class="uk-btns"></span></div><div class="uk-lista" id="' + uid + '-lista" role="group" aria-label="' + esc(TT.ariaLista) + '" hidden></div><div class="uk-msg" role="status" aria-live="polite"></div></div>' +
      (APP && ETAP === "wyniki" ? '<section class="uk-res" tabindex="-1" aria-label="' + esc(TT.ariaRes) + '"></section>' : "") +
      '<div class="uk-sheet">' + umowaHtml() + "</div>" +
      (!APP ? '<section class="uk-res" tabindex="-1" aria-label="' + esc(TT.ariaRes) + '" hidden></section>' : "") + "</div>";
    var root = el.querySelector(".uk"), sheet = root.querySelector(".uk-sheet"), RES = root.querySelector(".uk-res");
    if (O.tytul) { document.title = TT.tytul + (LANG === "en" ? ". Exercise" : ". Ćwiczenie"); document.documentElement.lang = LANG; }
    var $lista = root.querySelector(".uk-lista"), $st = root.querySelector(".uk-st"), $msg = root.querySelector(".uk-msg"), $btns = root.querySelector(".uk-btns");

    function msg(t) { $msg.textContent = t || ""; }
    function setPick(id, v) {
      S[id] = v; var b = document.getElementById(uid + "-p-" + id);
      var zm = v !== P[id].d;
      b.textContent = PP[id].o[v]; b.classList.toggle("uk-changed", zm);
      var bd = document.getElementById(uid + "-b-" + id); if (bd) bd.hidden = !zm;
      var pl = b.closest(".uk-pl"); if (pl) pl.classList.toggle("uk-pl-zm", !!pl.querySelector(".uk-pk.uk-changed"));
      document.querySelectorAll("#" + uid + "-o-" + id + " button").forEach(function (o) { var on = +o.dataset.i === v; o.setAttribute("aria-checked", String(on)); });
    }
    PICK_IDS.forEach(function (id) { setPick(id, S[id]); });

    function refreshFlags() {
      var full = nFl() >= LIMIT_FLAG;
      root.querySelectorAll(".uk-fl").forEach(function (b) {
        var on = b.getAttribute("aria-pressed") === "true";
        b.classList.toggle("uk-off", full && !on && !LOCK);
      });
    }
    function bar() {
      var lz = TT.licznikZm(nZm(), LIMIT_ZMIAN), lf = TT.licznikFl(nFl(), LIMIT_FLAG);
      var cnt = function (a, c) { return '<span class="uk-cnt ' + c + '"><span>' + esc(a[0]) + " <b>" + esc(a[1]) + "</b></span><small>" + esc(a[2]) + "</small></span>"; };
      $st.innerHTML = cnt(lz, "uk-cnt-z") + cnt(lf, "uk-cnt-f");
      var krotko = function (id) { var w = tekstZapisu(id).split(/\s+/); return w.slice(0, 4).join(" ") + (w.length > 4 ? "…" : ""); };
      var li = PICK_IDS.filter(function (id) { return S[id] !== P[id].d; }).map(function (id) {
        return '<button type="button" class="uk-go uk-go-z" data-go="p-' + id + '" aria-label="' + esc(TT.idzDo + R(id) + ", " + PP[id].t) + '"><b>' + esc(R(id)) + "</b> " + esc(PP[id].t) + "</button>";
      }).concat(FIX_IDS.filter(function (id) { return FL[id]; }).map(function (id) {
        return '<button type="button" class="uk-go uk-go-f" data-go="f-' + id + '" aria-label="' + esc(TT.idzDo + R(id)) + '">' + FLAG.replace("<svg", '<svg width="14" height="14"') + "<b>" + esc(R(id)) + "</b> " + esc(krotko(id)) + "</button>";
      }));
      $lista.innerHTML = li.length ? li.join("") : '<span class="uk-pusto">' + esc(TT.brakZm) + "</span>";
      $lista.hidden = !LISTA;
      var lb = '<button type="button" class="uk-btn uk-ghost" data-a="lista" aria-expanded="' + LISTA + '" aria-controls="' + uid + '-lista">' + esc(LISTA ? TT.ukryj : TT.pokaz(li.length)) + "</button>";
      var h = "";
      var rb = '<button type="button" class="uk-btn uk-ghost" data-a="reset">' + esc(CONFIRM === "reset" ? TT.resetQ : TT.reset) + "</button>";
      if (!APP) h = lb + rb + '<button type="button" class="uk-btn" data-a="zapisz">' + esc(TT.zapisz) + "</button>";
      else if (ETAP === "otwarte" && !SENT && BUSY) h = lb + '<button type="button" class="uk-btn" disabled>' + esc(TT.wysylanie) + "</button>";
      else if (ETAP === "otwarte" && !SENT) {
        if (CONFIRM === "wyslij") h = '<span class="uk-q">' + esc(TT.wyslijQ) + '</span><button type="button" class="uk-btn uk-ghost" data-a="wroc">' + esc(TT.wroc) + '</button><button type="button" class="uk-btn" data-a="wyslij2">' + esc(TT.wyslij) + "</button>";
        else h = lb + rb + '<button type="button" class="uk-btn" data-a="wyslij">' + esc(TT.wyslijUmowe) + "</button>";
      }
      if (APP && (SENT || ETAP !== "otwarte")) h = lb;
      $btns.innerHTML = h;
      refreshFlags(); save();
    }
    function lock() {
      LOCK = true; root.classList.add("uk-locked");
      root.querySelectorAll(".uk-pk").forEach(function (b) { b.setAttribute("aria-disabled", "true"); b.setAttribute("tabindex", "-1"); b.setAttribute("aria-expanded", "false"); });
      root.querySelectorAll(".uk-opts").forEach(function (o) { o.hidden = true; });
      root.querySelectorAll(".uk-fl").forEach(function (b) { b.disabled = true; b.classList.remove("uk-off"); });
      root.querySelectorAll(".uk-why input").forEach(function (i) { i.readOnly = true; });
    }
    function unlock() {
      if (!APP || SENT || ETAP !== "otwarte") return;
      LOCK = false; root.classList.remove("uk-locked");
      root.querySelectorAll(".uk-pk").forEach(function (b) { b.removeAttribute("aria-disabled"); b.setAttribute("tabindex", "0"); });
      root.querySelectorAll(".uk-fl").forEach(function (b) { b.disabled = false; });
      root.querySelectorAll(".uk-why input").forEach(function (i) { i.readOnly = false; });
      refreshFlags();
    }
    if (LOCK) lock();
    /* wysyłka rozpoczęta przed ponownym narysowaniem widoku: czekamy na jej wynik zamiast wysyłać drugi raz */
    if (PENDING) {
      BUSY = true;
      PENDING.p.then(function () {
        if (!root.isConnected) return;
        BUSY = false; SENT = true; CONFIRM = false; bar();
        msg(TT.wyslana);
      }, function () {
        if (!root.isConnected) return;
        BUSY = false; unlock(); bar(); msg(TT.blad);
      });
    }

    /* ---------- panel wariantów: otwieranie, strzałki, limit */
    function closeOpts(id, focus) {
      var o = document.getElementById(uid + "-o-" + id); if (!o || o.hidden) return;
      o.hidden = true; var pb = document.getElementById(uid + "-p-" + id); pb.setAttribute("aria-expanded", "false"); if (focus) pb.focus();
    }
    function closeAll() { PICK_IDS.forEach(function (id) { closeOpts(id, false); }); }
    function openOpts(id) {
      closeAll();
      var o = document.getElementById(uid + "-o-" + id), blocked = S[id] === P[id].d && nZm() >= LIMIT_ZMIAN;
      var lim = document.getElementById(uid + "-l-" + id); lim.hidden = !blocked;
      o.setAttribute("aria-describedby", blocked ? uid + "-l-" + id : "");
      o.querySelectorAll("button").forEach(function (b) { b.disabled = blocked && +b.dataset.i !== P[id].d; });
      o.hidden = false; document.getElementById(uid + "-p-" + id).setAttribute("aria-expanded", "true");
      var cur = o.querySelector('[aria-checked="true"]');
      o.querySelectorAll("button").forEach(function (b) { b.tabIndex = b === cur ? 0 : -1; });
      cur.focus();
      msg(blocked ? TT.limOtw(LIMIT_ZMIAN) : "");
    }
    function choose(id, v) {
      if (LOCK) return;
      if (S[id] === P[id].d && v !== P[id].d && nZm() >= LIMIT_ZMIAN) { msg(TT.limWyb(LIMIT_ZMIAN)); return; }
      setPick(id, v); closeOpts(id, true); CONFIRM = false; if (RES && !APP) RES.hidden = true;
      bar(); msg(nZm() >= LIMIT_ZMIAN ? TT.wszystkieZm : "");
    }

    root.addEventListener("click", function (e) {
      var t = e.target;
      var lb = t.closest("[data-lang]");
      if (lb) { var nl = lb.getAttribute("data-lang"); if (nl !== LANG) { store.set(JKEY, nl); save(); var o2 = {}; Object.keys(O).forEach(function (k) { o2[k] = O[k]; }); o2.jezyk = nl; mount(el, o2); var nb = el.querySelector('[data-lang="' + nl + '"]'); if (nb) nb.focus(); } return; }
      var go = t.closest("[data-go]");
      if (go) {
        var g = go.getAttribute("data-go"), cel = g.charAt(0) === "p" ? document.getElementById(uid + "-p-" + g.slice(2)) : root.querySelector('.uk-cl[data-f="' + g.slice(2) + '"]');
        LISTA = false; bar();
        if (cel) { cel.scrollIntoView({ block: "center" }); var fo = g.charAt(0) === "p" ? cel : cel.querySelector(".uk-fl"); if (fo && !LOCK) fo.focus({ preventScroll: true }); cel.classList.add("uk-blysk"); setTimeout(function () { cel.classList.remove("uk-blysk"); }, 1200); }
        return;
      }
      var a = t.closest("[data-a]");
      if (a) return action(a.getAttribute("data-a"));
      if (LOCK) return;
      var pk = t.closest(".uk-pk");
      if (pk) { var id = pk.dataset.p, o = document.getElementById(uid + "-o-" + id); if (o.hidden) openOpts(id); else closeOpts(id, true); return; }
      var c = t.closest(".uk-opts button");
      if (c) { if (!c.disabled) choose(c.dataset.p, +c.dataset.i); return; }
      var f = t.closest(".uk-fl");
      if (f) {
        var cl = f.closest(".uk-cl"), fid = cl.dataset.f;
        if (!FL[fid] && nFl() >= LIMIT_FLAG) { msg(TT.limFl(LIMIT_FLAG)); return; }
        if (FL[fid]) delete FL[fid]; else FL[fid] = true;
        cl.classList.toggle("uk-flagged", !!FL[fid]); f.setAttribute("aria-pressed", String(!!FL[fid]));
        CONFIRM = false; if (RES && !APP) RES.hidden = true; msg(""); bar();
      }
    });
    root.addEventListener("keydown", function (e) {
      if (LOCK) return;
      var t = e.target;
      if (t.classList && t.classList.contains("uk-pk")) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); t.click(); }
        if (e.key === "Escape") closeOpts(t.dataset.p, true);
        return;
      }
      var g = t.closest && t.closest(".uk-opts");
      if (!g) return;
      var id = g.id.split("-o-")[1], bs = Array.prototype.filter.call(g.querySelectorAll("button"), function (b) { return !b.disabled; }), i = bs.indexOf(t);
      var mv = function (j) { e.preventDefault(); var b = bs[(j + bs.length) % bs.length]; bs.forEach(function (x) { x.tabIndex = -1; }); b.tabIndex = 0; b.focus(); };
      if (e.key === "ArrowDown" || e.key === "ArrowRight") mv(i + 1);
      else if (e.key === "ArrowUp" || e.key === "ArrowLeft") mv(i - 1);
      else if (e.key === "Home") mv(0);
      else if (e.key === "End") mv(bs.length - 1);
      else if (e.key === "Escape") { e.preventDefault(); closeOpts(id, true); }
      else if (e.key === " ") { e.preventDefault(); t.click(); }
    });
    root.addEventListener("input", function (e) {
      var inp = e.target.closest(".uk-why input"); if (!inp) return;
      WHY[inp.closest(".uk-cl").dataset.f] = inp.value; save();
    });
    /* element z fokusem nie może chować się pod paskiem */
    root.addEventListener("focusin", function (e) {
      var b = root.querySelector(".uk-bar"); if (!b || b.contains(e.target)) return;
      try { if (!e.target.matches(":focus-visible")) return; } catch (er) { return; }
      var r = e.target.getBoundingClientRect(), dol = b.getBoundingClientRect().bottom;
      if (r.top < dol + 8 && b.getBoundingClientRect().top <= 1) window.scrollBy(0, r.top - dol - 24);
    });

    function action(a) {
      if (a === "reset") {
        if (CONFIRM !== "reset") { CONFIRM = "reset"; bar(); setTimeout(function () { if (CONFIRM === "reset") { CONFIRM = false; bar(); } }, 5000); return; }
        CONFIRM = false; closeAll();
        PICK_IDS.forEach(function (id) { setPick(id, P[id].d); });
        FL = {}; WHY = {};
        root.querySelectorAll(".uk-cl").forEach(function (cl) { cl.classList.remove("uk-flagged"); cl.querySelector(".uk-fl").setAttribute("aria-pressed", "false"); cl.querySelector(".uk-why input").value = ""; });
        if (RES && !APP) RES.hidden = true;
        msg(TT.przywrocono); bar(); return;
      }
      if (a === "lista") { LISTA = !LISTA; bar(); var tb = $btns.querySelector('[data-a="lista"]'); if (tb) tb.focus(); return; }
      if (a === "zapisz") { closeAll(); pokazPodsumowanie(false); return; }
      if (a === "wyslij") { closeAll(); CONFIRM = "wyslij"; bar(); var w = $btns.querySelector('[data-a="wyslij2"]'); if (w) w.focus(); return; }
      if (a === "wroc") { CONFIRM = false; bar(); return; }
      if (a === "wyslij2") {
        if (BUSY || SENT || REG[KEY]) return;
        closeAll(); BUSY = true; lock(); bar(); msg(TT.wysylanieMsg);
        var snapS = {}, snapFL = {};
        PICK_IDS.forEach(function (id) { snapS[id] = S[id]; }); Object.keys(FL).forEach(function (id) { snapFL[id] = true; });
        var odp = doOdpowiedzi(snapS, snapFL); odp.wersja = WERSJA;
        var p; try { p = O.onWyslij ? Promise.resolve(O.onWyslij(odp)) : Promise.reject(new Error("brak aplikacji")); } catch (er) { p = Promise.reject(er); }
        var wpis = { S: snapS, FL: snapFL, p: p }; REG[KEY] = wpis;
        p.then(function () {
          delete REG[KEY];
          store.set(KEY, { S: snapS, FL: snapFL, WHY: WHY, SENT: true, seed: seed, v: WERSJA });
          if (!root.isConnected) return;
          BUSY = false; SENT = true; CONFIRM = false; bar();
          msg(TT.wyslana);
        }, function (er) {
          delete REG[KEY];
          if (window.console) console.error(er);
          if (!root.isConnected) return;
          BUSY = false; unlock(); bar(); msg(TT.blad);
        });
      }
    }

    /* ---------- podsumowanie */
    function pokazPodsumowanie(zPunktami) {
      var K = klucz();
      if (!K) { RES.hidden = false; RES.innerHTML = "<p>" + esc(TT.bladKlucza) + "</p>"; return; }
      RES.innerHTML = K.podsumowanie({ lang: LANG, S: S, FL: FL, WHY: WHY, P: PP, PICK_IDS: PICK_IDS, FIX_IDS: FIX_IDS, ref: R, refs: function (t) { return refs(t, LANG); }, esc: esc, tekst: tekstZapisu, punkty: zPunktami ? wynik(S, FL) : null, grupa: O.grupa, limitZmian: LIMIT_ZMIAN, limitFlag: LIMIT_FLAG, app: APP });
      RES.hidden = false;
      if (!APP) RES.insertAdjacentHTML("beforeend", '<p><button type="button" class="uk-btn" data-a="dogory">' + esc(TT.doUmowy) + '</button></p>');
      var w = RES.querySelector('[data-a="dogory"]'); if (w) w.onclick = function () { sheet.scrollIntoView({ behavior: "smooth" }); var f = sheet.querySelector(".uk-pk"); if (f) f.focus({ preventScroll: true }); };
      RES.focus({ preventScroll: true }); RES.scrollIntoView({ behavior: "smooth" });
    }
    function tekstZapisu(id) { var u; UU.forEach(function (s) { s.u.forEach(function (x) { if (x.f === id) u = x; }); }); return u ? u.x : ""; }

    if (APP && ETAP === "zamkniete") msg(SENT ? TT.zamkZap : TT.zamkNie);
    if (APP && ETAP === "otwarte" && PENDING) msg(TT.wysylanieMsg);
    if (APP && ETAP === "otwarte" && SENT) msg(TT.wyslana);
    if (APP && ETAP === "wyniki") {
      if (!SENT) { RES.innerHTML = "<p>" + esc(TT.nieWyslana) + "</p>"; }
      else if (NIEPELNE) { RES.innerHTML = "<p>" + esc(TT.niepelne) + "</p>"; }
      else { RES.innerHTML = "<p>" + esc(TT.wczytywanie) + "</p>"; wczytajKlucz(O.kluczUrl, function () { pokazPodsumowanie(true); }); }
    }
    bar();
    return { stan: function () { return doOdpowiedzi(S, FL); }, wynik: function () { return wynik(S, FL); } };
  }

  window.UmowaReels = {
    wersja: WERSJA, limitZmian: LIMIT_ZMIAN, limitFlag: LIMIT_FLAG,
    P: P, EN: EN, PICK_IDS: PICK_IDS, FIX_IDS: FIX_IDS, ref: ref, refs: refs,
    mount: mount, doOdpowiedzi: doOdpowiedzi, zOdpowiedzi: zOdpowiedzi,
    wynik: function (wybory, flagi) { var o = zOdpowiedzi(wybory, flagi); if (!o.poprawne) return null; return wynik(o.S, o.FL); },
    maksimum: maksimum, statystyki: statystyki, wczytajKlucz: wczytajKlucz
  };
})();
