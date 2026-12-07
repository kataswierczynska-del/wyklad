/* Ćwiczenie „Umowa zlecenia na filmy dla kawiarni”. Klucz: komentarze, zapisy działające razem, scenariusze i punkty.
   W aplikacji ten plik wczytuje panel prowadzącej, a telefon studenta dopiero po odsłonięciu wyników.
   {@id} w tekstach zamienia się na numer paragrafu i ustępu z umowa.js. */
(function () {
  "use strict";

  /* ---------- skutki wariantów: z dla Zleceniobiorcy, k dla Kawiarni, w kolejności z umowa.js */
  var K = {
    osobiste: [
      { z: "Może oddać montaż komuś innemu, ale odpowiada za tę osobę jak za siebie. Gdy wolno wyznaczyć zastępcę i przyjmujący zlecenie od razu zawiadomi o nim dającego zlecenie, ustawa ogranicza jego odpowiedzialność do starannego wyboru zastępcy, a ten zapis to ograniczenie usuwa. Osoba od montażu może też stać się współtwórcą filmu, jeśli jej wkład jest twórczy.", k: "Ma jednego odpowiedzialnego za całość, nawet gdy montaż robi ktoś inny." },
      { z: "Nagrania i montaż wykonuje sam, więc nie odpowiada za cudzą pracę i nie powstaje problem współtwórcy. Umowa nie przewiduje zastępstwa, więc to, czy w razie choroby można przekazać pracę innej osobie, byłoby sporne.", k: "Wie, kto tworzy filmy i czyj styl dostaje." },
      { z: "Może przekazać pracę zastępcy. Po zawiadomieniu Kawiarni odpowiada tylko za staranny wybór zastępcy, a zastępca odpowiada wobec Kawiarni także sam.", k: "Musi przyjąć pracę innej osoby, ale wie, kto to jest." }],
    ai: [
      { z: "Może korzystać z AI, ale składa oświadczenie, które może okazać się nieprawdziwe. Elementy wygenerowane bez twórczego wkładu człowieka mogą nie być utworem, więc nie przysługują mu do nich prawa autorskie.", k: "Dostaje zapewnienie o prawach do całości, które w części wygenerowanej przez AI może nie mieć pokrycia." },
      { z: "Może korzystać z AI. Informacja o użyciu AI do tworzenia treści pozwala Kawiarni ocenić, które elementy mogą nie być chronione, i chroni Zleceniobiorcę przed zarzutem, że to ukrył.", k: "Wie, które elementy mogą nie być chronione." },
      { z: "Oświadczenia o prawach do całości nie ma, ale umowa nie określa, które funkcje programów do montażu są generatywne, więc granica między dozwolonym a zakazanym narzędziem może być sporna.", k: "Ma większą pewność, że filmy są twórczością człowieka." },
      { z: "Brzmi ostrożnie, ale Zleceniobiorca przyjmuje odpowiedzialność za elementy wygenerowane przez narzędzie, na których treść nie ma pełnego wpływu. Zapis nie mówi też, które elementy powstały z pomocą AI, więc Kawiarnia nie wie, czy są chronione.", k: "Ma zapewnienie, że koszt ewentualnych roszczeń poniesie Zleceniobiorca." }],
    platnosc: [
      { z: "Termin zapłaty zależy od przyjęcia filmów, a przyjęcie zależy od Kawiarni. Jeden nieprzyjęty film wstrzymuje zapłatę umówionej kwoty za cały miesiąc, choć część odpowiadającą minimalnej stawce godzinowej Kawiarnia i tak musi wypłacać co miesiąc.", k: "Płaci za miesiąc dopiero wtedy, gdy przyjmie wszystkie filmy." },
      { z: "Termin liczy się od jego własnych czynności, czyli od przekazania filmów i rachunku.", k: "Płaci także wtedy, gdy ma jeszcze uwagi do filmów." },
      { z: "Przez trzy miesiące pracuje bez pełnej zapłaty, a resztę dostaje miesiąc po zakończeniu umowy. W praktyce kredytuje Kawiarnię. Ustawa wymaga jednak, żeby co najmniej wynagrodzenie według minimalnej stawki godzinowej było wypłacane co miesiąc, i tej części zapis mu nie odbiera.", k: "Chce trzymać wynagrodzenie do końca współpracy, ale część odpowiadającą minimalnej stawce godzinowej i tak musi wypłacać co miesiąc." },
      { z: "Wygląda jak termin liczony od rachunku, ale rachunek można wystawić dopiero po przyjęciu filmów, więc zapłata i tak zależy od decyzji Kawiarni. Część odpowiadającą minimalnej stawce godzinowej Kawiarnia musi jednak wypłacać co miesiąc.", k: "Płaci dopiero po przyjęciu filmów i otrzymaniu plików źródłowych." }],
    forma: [
      { z: "Na polach eksploatacji objętych umową przestaje mieć prawa majątkowe do filmów i nie może ich sprzedać ani udzielać na nie licencji. Na innych polach prawa zachowuje. Twórcą pozostaje.", k: "Może dalej przenieść prawa i sama dochodzić roszczeń. Przeniesienie praw wymaga formy pisemnej." },
      { z: "Zachowuje prawa, ale nie może pozwalać innym na korzystanie z filmów w tym samym zakresie. Czy sam może z nich wtedy korzystać, zależy od brzmienia wyłączności i może być sporne.", k: "Ma wyłączność bez nabycia praw. Bez zgody w umowie nie może jednak upoważnić innej osoby do korzystania z filmów. Licencja wyłączna wymaga formy pisemnej." },
      { z: "Umowa nie zastrzega wyłączności, więc to licencja niewyłączna. Może udzielać licencji na te same filmy innym. Umowa nie mówi o czasie trwania ani o terytorium, więc licencja wygaśnie po pięciu latach i obejmuje tylko Polskę.", k: "Nie ma wyłączności, a licencja wygasa po pięciu latach. Bez zgody w umowie nie może też upoważnić innej osoby do korzystania z filmów." }],
    pola: [
      { z: "Formuła brzmi jak przepis, ale pól nie wymienia. Umowa obejmuje pola wyraźnie w niej wymienione, a tu wyraźnie wymieniony jest tylko internet. Kawiarnia może twierdzić, że chodzi o więcej, więc o zakres byłby spór.", k: "Część komentatorów uważa, że bez wymienienia pól umowa w tej części może być nieważna. Kawiarnia może więc mieć mniej, niż zakłada." },
      { z: "Pola są wymienione wprost i wąsko. Każde inne wykorzystanie wymaga nowej zgody, a więc zwykle nowej zapłaty.", k: "Nie może użyć filmów na stronie, na ekranach w lokalu ani w reklamie bez nowej umowy." },
      { z: "Pola są wymienione wprost, więc sporu o zakres nie ma. Kawiarnia dostaje internet i ekrany w lokalu, a druk i reklama zewnętrzna wymagają nowej zgody.", k: "Ma pewny zakres w internecie i w lokalu, ale nie poza nimi." },
      { z: "Pola są wymienione wprost, więc sporu nie ma, ale obejmują prawie każde użycie, także druk i reklamę zewnętrzną, bez dopłaty.", k: "Ma szeroki zakres, bo pola są wyraźnie wymienione." }],
    moment: [
      { z: "Kawiarnia nabywa prawa, zanim film przyjmie i zanim za niego zapłaci. Gdy nie zapłaci, Zleceniobiorcy zostaje roszczenie o zapłatę, ale prawa już przeszły.", k: "Może korzystać z filmu od razu, także jeśli go nie przyjmie." },
      { z: "Tak wygląda reguła ustawowa przy przeniesieniu praw, gdy umowa nie mówi inaczej. Dla licencji ustawa takiej reguły nie przewiduje. Kawiarnia może korzystać z filmu przed zapłatą.", k: "Korzysta z filmu od razu po przyjęciu." },
      { z: "Dopóki Kawiarnia nie zapłaci, publikowanie filmu narusza jego prawa. Daje to argument przy opóźnieniach w płatności.", k: "Musi zapłacić, zanim legalnie opublikuje filmy." }],
    zalezne: [
      { z: "Słowo „dostosowywać” brzmi technicznie, ale skrócenie filmu czy zmiana muzyki to ingerencja w film. Zależnie od jej zakresu prawo traktuje ją jako zmianę utworu albo jako jego przeróbkę, a w obu wypadkach bez zgody twórcy nie wolno jej dokonać. Zapis daje tę zgodę z góry, także dla osób, którym Kawiarnia to zleci.", k: "Może zmieniać filmy bez pytania o zgodę." },
      { z: "Zgoda obejmuje tylko zmiany techniczne. Skrócenie czy nowa muzyka wymagają jego zgody.", k: "Może przyciąć kadr i dodać napisy, ale nie skróci filmu do reklamy bez pytania." },
      { z: "Zmiany w filmie wymagają jego zgody. Tak jest też wtedy, gdy umowa nic nie mówi, nawet przy przeniesieniu całości praw majątkowych. Bez zgody można wprowadzić tylko zmiany wymuszone oczywistą koniecznością.", k: "Każdą zmianę poza oczywiście konieczną musi uzgadniać, co wydłuża przygotowanie publikacji." }],
    autorstwo: [
      { z: "Twórca może zdecydować, że utwór będzie udostępniany bez jego nazwiska, i ten zapis to robi, choć brzmi jak opis zwykłej praktyki marek. Widzowie nie dowiedzą się, kto zrobił filmy, choć Zleceniobiorca nadal jest autorem i może o tym mówić.", k: "Filmy wyglądają jak dzieło samej Kawiarni." },
      { z: "Buduje rozpoznawalność i zdobywa kolejnych klientów.", k: "Musi pamiętać o oznaczeniu przy każdej publikacji." },
      { z: "Zapis wygląda na zgodę na oznaczanie, ale to, czy warunki techniczne pozwalają, w praktyce ocenia Kawiarnia. W reklamie czy na ekranie w lokalu oznaczenia może nie być.", k: "Ma swobodę, kiedy oznaczać autora." }],
    portfolio: [
      { z: "Zapis brzmi jak zgoda, ale każde użycie zależy od zgody Kawiarni, której może nie udzielić.", k: "Decyduje o każdym pokazaniu filmów poza swoimi kanałami." },
      { z: "Może pokazać pracę kolejnym klientom. Filmy, których Kawiarnia nie opublikuje, zostają poza portfolio.", k: "Żaden film nie pojawi się poza jej kanałami przed premierą." },
      { z: "Może pokazać całą pracę. Pokazanie filmu przed jego publikacją może jednak naruszyć poufność z {@poufnosc}.", k: "Filmy mogą pojawić się poza jej kanałami także przed premierą." }],
    kara: [
      { z: "To 40 zł za każdy dzień i każdy opóźniony film, bez górnej granicy. Kara należy się bez względu na to, czy Kawiarnia poniosła szkodę. Sąd może zmniejszyć karę rażąco wygórowaną.", k: "Nie musi wykazywać szkody, a kara mobilizuje do terminowości." },
      { z: "Stawka dzienna jest ta sama, ale za filmy z jednego miesiąca kara nie przekroczy 200 zł.", k: "Ma nacisk na terminowość z przewidywalnym limitem." },
      { z: "Kawiarnia może żądać odszkodowania, ale musi wykazać szkodę i jej wysokość.", k: "Szkodę z opóźnienia jednego filmu trudno wykazać." }],
    wady: [
      { z: "Umowa nie mówi, kiedy film nie odpowiada umowie, a Kawiarnia może wydawać wskazówki co do treści. Odmowa oznacza nagranie filmu od nowa w 3 dni. Liczba odmów nie jest ograniczona.", k: "Może żądać nowego filmu, dopóki nie uzna go za odpowiedni." },
      { z: "Poprawia tylko to, co odbiega od harmonogramu i wskazówek przekazanych przed nagraniem, i wie, co ma poprawić.", k: "Dostaje poprawki, ale nie może żądać zmian, o których nie powiedziała przed nagraniem." },
      { z: "Umowa nie mówi, jak ustalić kwotę odpowiadającą wadzie, więc pierwszą ocenę robi Kawiarnia. Na jeden film przypada 100 zł wynagrodzenia.", k: "Może zapłacić mniej bez czekania na poprawki." }],
    wypowiedzenie: [
      { z: "Zapis wygląda symetrycznie, ale przy wypowiedzeniu zapłata obejmuje tylko filmy przyjęte. Filmy przekazane i jeszcze nieprzyjęte zostają bez zapłaty. Bez takiego zapisu dający zlecenie płaciłby część wynagrodzenia za dotychczasową pracę. Strony mogą to zmienić, ale wynagrodzenia według minimalnej stawki godzinowej za przepracowane godziny Zleceniobiorca nie może się zrzec.", k: "Rozlicza się tylko z tego, co sama przyjęła." },
      { z: "Zwykle ma jeszcze co najmniej miesiąc pracy i zapłaty po wypowiedzeniu, chyba że Kawiarnia rozwiąże umowę natychmiast z powodu naruszenia.", k: "Ma czas na znalezienie nowej osoby." },
      { z: "Bez ważnego powodu nie odejdzie, dopóki nie odda wszystkich filmów. Kawiarnia też jest związana. Co jest ważnym powodem, może być sporne.", k: "Ma pewność, że dostanie wszystkie filmy, ale sama też jest związana." },
      { z: "Każda strona może wypowiedzieć w każdym czasie. Gdy wypowiada Kawiarnia, płaci część wynagrodzenia za dotychczasową pracę, bez ograniczenia do filmów przyjętych. Zwrot wydatków może być sporny, bo według {@koszty} wynagrodzenie obejmuje wszystkie koszty. Kto wypowiada bez ważnego powodu, odpowiada za szkodę.", k: "Może zakończyć współpracę od razu, płacąc za to, co już zrobiono, a gdy nie ma ważnego powodu, także odszkodowanie." }]
  };

  /* ---------- zapisy stałe: r 2 poważne skutki, 1 do sprawdzenia, 0 bez punktów (n wyjaśnia dlaczego) */
  var F = {
    przedmiot: { r: 0, n: "Za ten zapis nie ma punktów, bo sam nie przesuwa ryzyka na Zleceniobiorcę.", c: "Opis podaje liczbę filmów, czas trwania i sposób ustalania harmonogramu. Umowa nosi nazwę umowy zlecenia, ale o tym, jaką umową jest naprawdę, decyduje jej treść, a przy filmach jako konkretnych rezultatach można by bronić także poglądu, że to umowa o dzieło." },
    wskazowki: { r: 1, c: "Przepisy o zleceniu zakładają, że przyjmujący zlecenie wykonuje je w sposób wskazany przez dającego zlecenie. Odstąpić od tego sposobu bez jego zgody może tylko wtedy, gdy nie da się jej uzyskać i można przypuszczać, że dający zlecenie zgodziłby się na zmianę. Zapis obejmuje jednak także treść filmów, a razem z {@wady} daje Kawiarni wpływ na to, czy film zostanie przyjęty." },
    gotowosc: { r: 2, c: "Zapis wygląda technicznie, ale oznacza gotowość na wezwanie z jednodniowym wyprzedzeniem, także wieczorem i w weekend. Film z wydarzenia nie zwiększa wynagrodzenia, bo liczy się do ośmiu filmów. Jeśli Zleceniobiorca nie może przyjść, film nie powstanie w terminie, a to uruchamia zapisy o opóźnieniu z § 6. Za każdą godzinę należy się jednak co najmniej minimalna stawka godzinowa, a przy 800 zł miesięcznie wystarcza ona na około 25 godzin pracy." },
    koszty: { r: 1, c: "Bez takiego zapisu dający zlecenie zwraca wydatki, które przyjmujący zlecenie poczynił w celu należytego wykonania zlecenia. Tu zwrotu nie ma, więc licencje na muzykę, rekwizyty czy dojazdy na wydarzenia zmniejszają realne wynagrodzenie." },
    przyjecie: { r: 2, c: "Zapis brzmi jak udogodnienie, ale umowa nie podaje terminu na przyjęcie. Jeśli Kawiarnia filmu nie opublikuje i nic nie napisze, ustawa uzna film za przyjęty dopiero po sześciu miesiącach, czyli długo po zakończeniu umowy. Od przyjęcia mogą zależeć zapłata, chwila przejścia praw i rozliczenie przy wypowiedzeniu." },
    materialy: { r: 1, c: "Przekazanie plików to przekazanie egzemplarzy, które samo nie przenosi praw autorskich. Kawiarnia dostaje jednak materiał, z którego może złożyć kolejne filmy, a to, w jakim zakresie wolno jej to zrobić, zależy od zapisów § 4 o prawach i zmianach." },
    kwota: { r: 0, n: "Za ten zapis nie ma punktów, bo ćwiczenie nie ocenia wysokości wynagrodzenia, a ustawa chroni minimalną stawkę godzinową.", c: "Przy umowie zlecenia za każdą godzinę należy się co najmniej minimalna stawka godzinowa, w 2026 roku 31,40 zł brutto. Przy 800 zł miesięcznie wystarcza to na około 25 godzin pracy, a gdy godzin jest więcej, należy się co najmniej stawka minimalna za każdą z nich. Tego prawa nie można się zrzec." },
    wszystko: { r: 1, c: "Bez takiego zapisu twórcy przysługuje odrębne wynagrodzenie za korzystanie z utworu na każdym odrębnym polu eksploatacji. Ustawa pozwala umówić się inaczej i ten zapis to robi. Im szersze pola w § 4, tym więcej Kawiarnia dostaje za tę samą kwotę." },
    godziny: { r: 0, n: "Ten zapis chroni także Zleceniobiorcę.", c: "Umowa zlecenia powinna określać sposób potwierdzania liczby godzin, a ten zapis to robi. Zestawienie godzin pozwala sprawdzić, czy 800 zł miesięcznie nie spada poniżej minimalnej stawki godzinowej." },
    wczesniejsze: { r: 2, c: "Pierwsze zdanie brzmi jak zgoda, a drugie rozszerza ust. 1 na wszystko, co jest w filmie. Kawiarnia może twierdzić, że własna czołówka czy oprawa użyta w filmie wchodzi w zakres przeniesienia albo licencji, bez osobnej zapłaty. Ustawa wymaga wyraźnego zapisu o przeniesieniu praw, więc samodzielna czołówka raczej zostaje przy Zleceniobiorcy, ale spór o to jest realny." },
    osobisteprawa: { r: 1, c: "Autorskich praw osobistych nie można zbyć ani się ich zrzec, więc zapis ich nie odbiera. Ma jednak zobowiązać Zleceniobiorcę, że nie będzie się na nie powoływał, na przykład gdy Kawiarnia zmieni film albo pominie jego nazwisko. To, jak daleko takie zobowiązanie sięga i czy w całości wiąże, jest sporne." },
    gwarancja: { r: 2, c: "Osoba trzecia nadal może żądać zapłaty od Kawiarni, ale zwolnienie z odpowiedzialności oznacza, że Zleceniobiorca musi zadbać, żeby Kawiarnia nie poniosła z tego powodu kosztów. Gdy ktoś zgłosi roszczenie, na przykład za muzykę albo grafikę, koszt spada na Zleceniobiorcę. Zapis nie ma górnej granicy." },
    wizerunek: { r: 0, n: "Za ten zapis nie ma punktów, bo przenosi obowiązek zbierania zgód na Kawiarnię.", c: "Rozpowszechnianie wizerunku co do zasady wymaga zgody osoby na nim przedstawionej. Zapis nakłada obowiązek zbierania zgód na Kawiarnię i pozwala Zleceniobiorcy odmówić nagrania. Warto jednak zestawić go z {@gwarancja}, bo oświadczenie, że filmy nie naruszają praw osób trzecich, obejmuje też wizerunek osób w filmach." },
    poufnosc: { r: 1, c: "Zapis dotyczy tylko informacji niepublicznych i ma określony czas. Jest jednak szeroki, bo obejmuje wszystkie niepubliczne informacje o Kawiarni, a film przed publikacją też może być informacją o planowanej promocji. Za naruszenie grozi kara z {@karaNDA}." },
    karaNDA: { r: 2, c: "Kara wynosi 2400 zł, czyli tyle, ile całe wynagrodzenie, i należy się bez względu na wysokość szkody. Na zasadach ogólnych kara zastępuje odszkodowanie, a drugie zdanie może być czytane jako zgoda na żądanie odszkodowania ponad karę. Zapis nie mówi, czy kara należy się za każde naruszenie osobno. Można żądać zmniejszenia kary rażąco wygórowanej, ale rozstrzyga o tym sąd." },
    konkurencja: { r: 2, c: "Zakaz konkurencji po zakończeniu umowy, za który Zleceniobiorca nic nie dostaje. Kodeks cywilny nie reguluje zakazu konkurencji w umowie zlecenia. Sąd Najwyższy oceniał nieodpłatny zakaz po zakończeniu umowy różnie, w starszym orzecznictwie jako sprzeczny z zasadami współżycia społecznego, w nowszym jako dopuszczalny. Dla pracowników Kodeks pracy wymaga za taki zakaz odszkodowania." },
    formaty: { r: 2, c: "Pomysły i koncepcje nie są chronione prawem autorskim, chroniony jest sposób ich wyrażenia. Ten zapis tworzy jednak zobowiązanie umowne, więc użycie tego samego pomysłu na film u innego klienta może być naruszeniem umowy, choć nie narusza praw autorskich. Zakaz nie ma ograniczenia w czasie, a słowa „koncepcja” i „format” są nieostre." },
    straty: { r: 2, c: "Na zasadach ogólnych dłużnik nie odpowiada, gdy niewykonanie wynika z okoliczności, za które odpowiedzialności nie ponosi. Ten zapis zostawia zwolnienie tylko dla siły wyższej, a dłużnik może w umowie przyjąć szerszą odpowiedzialność, choć sąd mógłby taki ogólny zapis czytać wąsko. Zwykłe przeszkody, na przykład choroba czy awaria telefonu, mogą nie zostać uznane za siłę wyższą." },
    rozwiazanie: { r: 2, c: "Zapis nie odróżnia naruszeń drobnych od poważnych. Według jego brzmienia jednodniowe opóźnienie jednego filmu wystarczy, żeby Kawiarnia zakończyła współpracę z dnia na dzień. Zleceniobiorca ma podobne uprawnienie tylko przy opóźnieniu w zapłacie ({@zaplataRozw}), a z przepisów o zleceniu może wypowiedzieć umowę z ważnych powodów." },
    sprzet: { r: 0, n: "Ten zapis chroni Zleceniobiorcę.", c: "Zapis przenosi na Kawiarnię ryzyko szkód przy nagraniach w jej lokalu, także tych wyrządzonych przez gości." },
    zaplataRozw: { r: 0, n: "Ten zapis chroni Zleceniobiorcę.", c: "Zapis daje Zleceniobiorcy wyjście z umowy, gdy Kawiarnia nie płaci. Jest jednak wąski w porównaniu z {@rozwiazanie}, który pozwala Kawiarni rozwiązać umowę przy każdym naruszeniu." },
    pismo: { r: 0, n: "Za ten zapis nie ma punktów, bo działa tak samo wobec obu stron.", c: "Ustne obietnice ani ustalenia w e-mailu czy komunikatorze, na przykład „dopłacimy za dodatkowe filmy”, nie zmienią umowy, bo forma pisemna wymaga podpisu własnoręcznego albo kwalifikowanego podpisu elektronicznego." }
  };

  /* ---------- punkty: za wybrany wariant (względem propozycji Kawiarni) i za flagę */
  var PT = { osobiste: [0, 1, 2], ai: [0, 3, 2, 0], platnosc: [0, 3, -2, 0], forma: [0, 1, 2], pola: [0, 2, 1, -1], moment: [0, 1, 3], zalezne: [0, 2, 3], autorstwo: [0, 2, 1], portfolio: [0, 2, 2], kara: [0, 2, 3], wady: [0, 3, 1], wypowiedzenie: [0, 2, 1, 2] };
  var FW = { wskazowki: 1, gotowosc: 2, koszty: 1, przyjecie: 3, materialy: 1, wszystko: 1, wczesniejsze: 2, osobisteprawa: 1, gwarancja: 3, poufnosc: 1, karaNDA: 3, konkurencja: 2, formaty: 2, straty: 3, rozwiazanie: 3 };

  /* ---------- zapisy działające razem */
  var C = [
    [function (S, h) { return !h("osobiste", 1); }, "Druga osoba przy filmie i prawa", "Zapis o wykonaniu dopuszcza pracę innej osoby, a jeśli jej wkład jest twórczy, staje się ona współtwórcą filmu. Zleceniobiorca rozporządza prawami do całych filmów, ale do części stworzonej przez kogoś innego może nie mieć praw, jeśli nie nabędzie ich w umowie z tą osobą."],
    [function (S, h) { return h("ai", 0); }, "Oświadczenie o prawach i zwolnienie z odpowiedzialności", "Zleceniobiorca oświadcza w {@ai}, że ma prawa do całości filmów, a w {@gwarancja} zwalnia Kawiarnię z odpowiedzialności. Jeśli część filmu wygenerowało AI, oba zapisy mogą obrócić się przeciw niemu."],
    [function (S, h) { return h("ai", 3); }, "Odpowiedzialność za AI i zwolnienie z odpowiedzialności", "Zleceniobiorca odpowiada za elementy wygenerowane przez AI według {@ai}, a według {@gwarancja} zwalnia Kawiarnię z odpowiedzialności. Oba zapisy kierują koszt ewentualnych roszczeń do niego."],
    [function (S, h) { return h("pola", 0); }, "Formuła „wszystkie znane pola”", "Umowa bez wymienienia pól eksploatacji to sytuacja, w której obie strony nie wiedzą, co naprawdę przeszło albo na co pozwala licencja. Kawiarnia ryzykuje, że ma mniej, niż zapłaciła, a Zleceniobiorca, że wejdzie w spór."],
    [function (S, h) { return h("forma", 2); }, "Licencja bez słowa o wyłączności", "Jeśli Kawiarni zależy na tym, żeby filmy były tylko jej, licencja niewyłączna tego nie daje. Po pięciu latach licencja wygasa i obejmuje tylko Polskę, bo umowa nie określa czasu jej trwania ani terytorium."],
    [function (S, h) { return h("platnosc", 0) || h("platnosc", 3); }, "Przyjęcie filmu w rękach Kawiarni", "Zapłata zależy od przyjęcia filmów, a według {@przyjecie} przyjęcie następuje przez publikację albo oświadczenie Kawiarni, bez terminu. Dopóki Kawiarnia nie przyjmie jednego filmu, termin zapłaty umówionej kwoty za cały miesiąc nie zaczyna biec, a ustawa uzna film za przyjęty dopiero po sześciu miesiącach milczenia. Część odpowiadającą minimalnej stawce godzinowej Kawiarnia musi wypłacać co miesiąc."],
    [function (S, h) { return h("moment", 0) && h("wypowiedzenie", 0); }, "Prawa przechodzą, zapłata nie", "Prawa przechodzą z przekazaniem pliku, a przy wypowiedzeniu Kawiarnia płaci tylko za filmy przyjęte. Według brzmienia umowy filmy przekazane i nieprzyjęte zostają u Kawiarni razem z prawami, bez zapłaty umówionej kwoty."],
    [function (S, h) { return h("moment", 0) && h("platnosc", 2); }, "Korzystanie przed zapłatą", "Kawiarnia nabywa prawa z przekazaniem plików i może publikować filmy przez trzy miesiące, zanim zapłaci umówioną kwotę."],
    [function (S, h) { return h("moment", 2) && h("platnosc", 2); }, "Prawa po zapłacie, zapłata na końcu", "Prawa przejdą dopiero po zapłacie, a zapłata umówionej kwoty jest po zakończeniu umowy. Przez cały czas trwania umowy Kawiarnia nie może legalnie publikować filmów, czyli zapisy przeczą celowi umowy."],
    [function (S, h) { return h("moment", 1) && (h("platnosc", 0) || h("platnosc", 3)); }, "Przyjęcie decyduje o prawach i o zapłacie", "Zarówno chwila przejścia praw, jak i termin zapłaty zależą od przyjęcia, a przyjęcie zależy od Kawiarni."],
    [function (S, h) { return h("moment", 1) && h("platnosc", 2); }, "Prawa z przyjęciem, zapłata na końcu", "Prawa przechodzą z przyjęciem filmu, a zapłata umówionej kwoty następuje dopiero po zakończeniu umowy, więc Kawiarnia może korzystać z przyjętych filmów przez cały czas trwania umowy, zanim zapłaci."],
    [function (S, h) { return h("kara", 0); }, "Kara bez limitu i nagrania na wezwanie", "Kara rośnie za każdy film i każdy dzień bez górnej granicy, a {@gotowosc} pozwala wezwać Zleceniobiorcę na nagranie z jednodniowym wyprzedzeniem."],
    [function (S, h) { return S.kara < 2; }, "Kara i odszkodowanie", "Na zasadach ogólnych kara umowna zastępuje odszkodowanie, a odszkodowania ponad karę można żądać, gdy strony tak postanowiły. {@straty} osobno przewiduje odpowiedzialność za szkodę z opóźnienia. Czy to oznacza zgodę na odszkodowanie ponad karę, rozstrzygałby sąd przy wykładni umowy."],
    [function (S, h) { return h("kara", 2); }, "Zasady ogólne, ale z wyjątkiem", "Kary nie ma, ale {@straty} zostaje. Zleceniobiorca odpowiada za szkodę z opóźnienia we wszystkich wypadkach poza siłą wyższą, czyli szerzej niż na zasadach ogólnych."],
    [function (S, h) { return h("wady", 0) && S.kara < 2; }, "Odmowa przyjęcia i kara", "Po odmowie przyjęcia Zleceniobiorca ma 3 dni na nowy film. Umowa nie mówi, czy w tym czasie kara za opóźnienie już biegnie, więc to może być sporne."],
    [function (S, h) { return h("wady", 0); }, "Wskazówki i odmowa przyjęcia", "Kawiarnia może wydawać wskazówki co do treści według {@wskazowki}, a film, który ich nie uwzględnia, może uznać za nieodpowiadający umowie. Razem te zapisy dają jej dużą swobodę w żądaniu nowych filmów."],
    [function (S, h) { return h("zalezne", 0); }, "Zmiany i prawa osobiste", "Kawiarnia może zmieniać długość, napisy i muzykę, także rękami innych osób, a {@osobisteprawa} ma zobowiązać Zleceniobiorcę, że nie będzie się powoływał na prawa osobiste, gdyby zmiany mu nie odpowiadały."],
    [function (S, h) { return !h("autorstwo", 1) && h("portfolio", 0); }, "Praca bez śladu", "Filmy mogą być publikowane bez nazwiska autora, a pokazanie ich w portfolio zależy od zgody Kawiarni. Po trzech miesiącach pracy Zleceniobiorca może nie mieć czego pokazać kolejnym klientom, a {@konkurencja} i {@formaty} dodatkowo ograniczają jego pracę dla innych."],
    [function (S, h) { return h("portfolio", 2); }, "Portfolio i poufność", "Zleceniobiorca może pokazywać filmy w portfolio, ale film przed publikacją może być informacją o planowanej promocji. Pokazanie go za wcześnie może naruszyć {@poufnosc}, za co grozi kara 2400 zł."],
    [function (S, h) { return h("wypowiedzenie", 2); }, "Związanie i natychmiastowe rozwiązanie", "Strony nie mogą wypowiedzieć umowy przed ostatnim filmem, ale {@rozwiazanie} pozwala Kawiarni rozwiązać ją natychmiast przy każdym naruszeniu. Zleceniobiorca ma takie wyjście tylko przy opóźnieniu w zapłacie i z ważnych powodów."],
    [function (S, h) { return h("forma", 0); }, "Własna czołówka w przeniesieniu", "Przy przeniesieniu praw Kawiarnia może twierdzić na podstawie {@wczesniejsze}, że przeniesienie obejmuje także wcześniejsze elementy użyte w filmach, na przykład czołówkę."],
    [function (S, h) { return h("osobiste", 1); }, "Osobiste wykonanie i siła wyższa", "Umowa nie przewiduje zastępstwa, a od odpowiedzialności za szkodę z opóźnienia zwalnia według {@straty} tylko siła wyższa. Czy choroba będzie za nią uznana i czy pozwala przekazać pracę innej osobie, może być sporne."]
  ];

  /* ---------- sytuacje z życia umowy */
  function scen(S) {
    var out = [], t = "";
    if (S.kara === 0) t = "Według umowy kara wynosiłaby 40 zł za każdy dzień i każdy film, czyli 640 zł za dwa filmy po osiem dni, a to więcej niż trzy czwarte wynagrodzenia za miesiąc. Zleceniobiorca może się bronić tym, że opóźnienie wynikło z choroby, za którą nie odpowiada, a Kawiarnia tym, że {@straty} zwalnia go tylko przy sile wyższej. Rozstrzygnięcie byłoby sporne.";
    if (S.kara === 1) t = "Według umowy kara wynosiłaby 640 zł, ale limit ogranicza ją do 200 zł. To, czy kara należy się przy opóźnieniu z powodu choroby, byłoby sporne.";
    if (S.kara === 2) t = "Kary nie ma. Kawiarnia może żądać odszkodowania, jeśli wykaże szkodę, a {@straty} zwalnia Zleceniobiorcę tylko przy sile wyższej.";
    t += " Na podstawie {@rozwiazanie} Kawiarnia może też rozwiązać umowę ze skutkiem natychmiastowym.";
    if (S.osobiste === 0) t += " Zleceniobiorca mógł oddać montaż innej osobie, ale nagrania musiał zrobić sam.";
    if (S.osobiste === 1) t += " Umowa nie przewiduje zastępstwa, więc przekazanie pracy innej osobie na czas choroby byłoby sporne.";
    if (S.osobiste === 2) t += " Zleceniobiorca mógł wyznaczyć zastępcę i zawiadomić Kawiarnię, co ograniczyłoby jego odpowiedzialność do starannego wyboru zastępcy.";
    out.push(["Zleceniobiorca choruje i oddaje dwa filmy z drugiego miesiąca osiem dni po terminie.", t]);

    var u = "";
    if (S.wypowiedzenie === 0) u = "Umowa kończy się po dwóch tygodniach. Filmy z drugiego miesiąca nie zostały przyjęte, bo według {@przyjecie} przyjęcie następuje przez publikację albo oświadczenie, więc według brzmienia umowy nie ma za nie zapłaty. Zleceniobiorca może jednak żądać co najmniej wynagrodzenia według minimalnej stawki godzinowej za przepracowane godziny, a o tym, czy Kawiarnia mogła uzależnić zapłatę od własnej decyzji o przyjęciu, rozstrzygałby sąd.";
    if (S.wypowiedzenie === 1) u = "Umowa kończy się najwcześniej na koniec kolejnego miesiąca kalendarzowego, więc praca i zapłata trwają jeszcze co najmniej miesiąc.";
    if (S.wypowiedzenie === 2) u = "Kawiarnia nie może wypowiedzieć umowy przed ostatnim filmem bez ważnego powodu. Może ją natomiast rozwiązać natychmiast na podstawie {@rozwiazanie}, jeśli dojdzie do naruszenia.";
    if (S.wypowiedzenie === 3) u = "Kawiarnia może wypowiedzieć umowę w każdej chwili, ale płaci część wynagrodzenia za dotychczasową pracę, także za filmy nieprzyjęte, a bez ważnego powodu odpowiada też za szkodę.";
    if (S.platnosc === 0 || S.platnosc === 3) u += " Termin zapłaty umówionej kwoty za drugi miesiąc liczy się od przyjęcia filmów, które nie nastąpiło.";
    if (S.platnosc === 1) u += " Termin zapłaty za drugi miesiąc biegnie od doręczenia rachunku, niezależnie od przyjęcia.";
    if (S.platnosc === 2) u += " Zapłata umówionej kwoty miała nastąpić 30 dni po zakończeniu umowy, ale część według minimalnej stawki godzinowej Kawiarnia musiała wypłacać co miesiąc.";
    if (S.moment === 0) u += " Prawa do filmów przeszły z przekazaniem plików, więc Kawiarnia może je opublikować także po rozstaniu.";
    if (S.moment === 1) u += " Filmy nie zostały przyjęte, więc prawa do nich nie przeszły. Gdy jednak Kawiarnia je opublikuje, publikacja oznacza przyjęcie według {@przyjecie}.";
    if (S.moment === 2) u += " Prawa przechodzą z zapłatą, więc bez zapłaty Kawiarnia nie może legalnie opublikować filmów.";
    out.push(["Kawiarnia otrzymuje wszystkie filmy z drugiego miesiąca, nie publikuje ich i wypowiada umowę.", u]);

    var r = "";
    if (S.pola === 0) r = "Umowa wyraźnie wymienia tylko internet, więc to, czy obejmuje reklamę na przystanku, jest sporne.";
    if (S.pola === 1) r = "Reklama na przystanku nie mieści się w polach eksploatacji, więc Kawiarnia potrzebuje nowej zgody Zleceniobiorcy.";
    if (S.pola === 2) r = "Pola są wymienione wprost, ale reklamy zewnętrznej wśród nich nie ma, więc Kawiarnia potrzebuje nowej zgody Zleceniobiorcy.";
    if (S.pola === 3) r = "Reklama zewnętrzna jest wśród wymienionych pól, więc takie użycie mieści się w umowie.";
    if (S.zalezne === 0) r += " Skrócenie filmu mieści się w zgodzie na dostosowanie, także gdy robi to agencja.";
    if (S.zalezne === 1) r += " Skrócenie wykracza poza zmianę formatu i napisy, więc wymaga zgody Zleceniobiorcy.";
    if (S.zalezne === 2) r += " Skrócenie wymaga zgody Zleceniobiorcy.";
    if (S.forma >= 1) r += " Przy licencji, także wyłącznej, upoważnienie innej osoby do korzystania z filmu wymaga zgody w umowie, a ta umowa jej nie zawiera, co może mieć znaczenie przy współpracy z agencją.";
    if (S.forma === 2) r += " Licencja jest też niewyłączna, więc prawo autorskie nie przeszkadza w udzieleniu licencji na ten sam film innym, choć film z marką i gośćmi Kawiarni trudno byłoby wykorzystać gdzie indziej.";
    if (S.autorstwo === 1) r += " Kawiarnia zobowiązała się oznaczać autora w opisie publikacji, a reklama na przystanku takiego opisu nie ma.";
    if (S.autorstwo === 2) r += " Oznaczenie zależy od warunków technicznych, więc na ekranie przystankowym może go nie być.";
    out.push(["Kawiarnia skraca jeden film i oddaje go agencji, która wyświetla go w reklamie na przystanku.", r]);

    var m = "Właściciel praw może żądać zapłaty od Kawiarni. Według {@koszty} koszty licencji na muzykę mieszczą się w wynagrodzeniu Zleceniobiorcy, a według {@gwarancja} zwalnia on Kawiarnię z odpowiedzialności, więc Kawiarnia będzie żądać tej kwoty od niego, bez górnej granicy.";
    if (S.zalezne === 0) m += " Jeśli muzykę zmieniła Kawiarnia albo agencja przy dostosowaniu filmu, przerzucenie kosztu na Zleceniobiorcę byłoby sporne.";
    if (S.ai === 0) m += " Oświadczenie z {@ai} o prawach do całości filmów dodatkowo obciąża Zleceniobiorcę.";
    if (S.ai === 3) m += " Według {@ai} Zleceniobiorca odpowiada też za elementy wygenerowane przez AI.";
    out.push(["Właściciel praw do muzyki z jednego filmu zgłasza roszczenie wobec Kawiarni.", m]);

    var n = "Zakaz z {@konkurencja} trwa sześć miesięcy, więc to zlecenie wchodzi w jego zakres. Ważność takiego nieodpłatnego zakazu oceniano w orzecznictwie różnie. Także po sześciu miesiącach {@formaty} nie pozwala użyć koncepcji i formatów opracowanych dla Kawiarni.";
    if (S.portfolio === 0) n += " Pokazanie fragmentów filmów w portfolio wymaga zgody Kawiarni.";
    if (S.portfolio === 1) n += " Może pokazać filmy, które Kawiarnia opublikowała.";
    if (S.portfolio === 2) n += " Może pokazać filmy, o ile nie ujawni przy tym informacji poufnych.";
    if (S.forma === 0) n += " Prawa do filmów przeszły na Kawiarnię, a według {@wczesniejsze} Kawiarnia może twierdzić, że także do czołówki użytej w filmach.";
    if (S.forma === 2) n += " Licencja jest niewyłączna, więc może udzielić licencji na te same filmy innej kawiarni, o ile nie narusza przy tym zakazu z {@konkurencja}.";
    out.push(["Miesiąc po zakończeniu umowy inna kawiarnia z Poznania proponuje Zleceniobiorcy zlecenie i chce zobaczyć jego filmy.", n]);
    return out;
  }

  /* ---------- wersja angielska klucza: te same identyfikatory, kolejność i warunki co wyżej */
  var K_EN = {
    osobiste: [
      { z: "They may hand the editing to someone else, but they are liable for that person as for themselves. Where a substitute is allowed and the mandatary promptly notifies the mandator, the law limits liability to choosing the substitute with due care, and this term removes that limit. The person doing the editing may also become a co-author of the film if their contribution is creative.", k: "Has one person responsible for everything, even if someone else does the editing." },
      { z: "They film and edit themselves, so they are not liable for anyone else's work and there is no co-authorship issue. The contract does not provide for a substitute, so whether the work could be handed to someone else in case of illness would be disputable.", k: "Knows who makes the films and whose style it gets." },
      { z: "They may hand the work to a substitute. After notifying the Café they are liable only for choosing the substitute with due care, and the substitute is also directly liable to the Café.", k: "Has to accept work by another person, but knows who it is." }],
    ai: [
      { z: "They may use AI, but they make a statement that may turn out to be untrue. Elements generated without human creative input may not be works, so no copyright in them belongs to the Contractor.", k: "Gets an assurance about rights to the whole film that may have no basis for the AI-generated part." },
      { z: "They may use AI. Telling the Café when AI is used to create content lets the Café judge which elements may be unprotected and protects the Contractor from the accusation of hiding it.", k: "Knows which elements may be unprotected." },
      { z: "The statement about rights to the whole film is gone, but the contract does not say which functions of editing software are generative, so the line between allowed and forbidden tools may be disputable.", k: "Has more certainty that the films are human work." },
      { z: "It sounds careful, but the Contractor takes on liability for elements generated by the tool, whose content they do not fully control. The term also does not say which elements were made with AI, so the Café does not know whether they are protected.", k: "Has an assurance that the Contractor will bear the cost of any claims." }],
    platnosc: [
      { z: "The payment date depends on acceptance of the films, and acceptance depends on the Café. One film that is not accepted holds back payment of the agreed sum for the whole month, although the Café must still pay the part corresponding to the minimum hourly rate every month.", k: "Pays for a month only once it has accepted all its films." },
      { z: "The deadline runs from the Contractor's own actions, that is from handing over the films and the bill.", k: "Pays even if it still has comments on the films." },
      { z: "For three months they work without full pay and receive the rest a month after the contract ends. In practice they lend money to the Café. The law, however, requires that at least the pay based on the minimum hourly rate is paid every month, and this term cannot take that part away.", k: "Wants to keep the fee until the end of the cooperation, but must still pay the part corresponding to the minimum hourly rate every month." },
      { z: "It looks like a deadline running from the bill, but the bill can be issued only after the films are accepted, so payment still depends on the Café's decision. The Café must, however, pay the part corresponding to the minimum hourly rate every month.", k: "Pays only after accepting the films and receiving the source files." }],
    forma: [
      { z: "In the fields of exploitation covered by the contract they lose the economic rights to the films and cannot sell or license them. In other fields they keep the rights. They remain the author.", k: "May transfer the rights further and enforce them itself. A transfer of rights must be made in writing." },
      { z: "They keep the rights but cannot allow others to use the films in the same scope. Whether they can use the films themselves depends on how the exclusivity is worded and may be disputable.", k: "Has exclusivity without acquiring the rights. Without consent in the contract, however, it cannot authorise anyone else to use the films. An exclusive licence must be in writing." },
      { z: "The contract does not reserve exclusivity, so this is a non-exclusive licence. They may license the same films to others. The contract says nothing about duration or territory, so the licence expires after five years and covers only Poland.", k: "Has no exclusivity, and the licence expires after five years. Without consent in the contract it also cannot authorise anyone else to use the films." }],
    pola: [
      { z: "The wording sounds like a statute, but it does not list any fields. The contract covers the fields expressly listed in it, and here only the internet is expressly listed. The Café may argue that more is covered, so the scope would be disputed.", k: "Some commentators take the view that without listing the fields the contract may be invalid in that part. The Café may therefore have less than it assumes." },
      { z: "The fields are listed expressly and narrowly. Any other use requires new consent, and usually new payment.", k: "Cannot use the films on its website, on screens in the café or in advertising without a new agreement." },
      { z: "The fields are listed expressly, so there is no dispute about scope. The Café gets the internet and screens on its premises, while print and outdoor advertising require new consent.", k: "Has a certain scope on the internet and on its premises, but not beyond." },
      { z: "The fields are listed expressly, so there is no dispute, but they cover almost every use, including print and outdoor advertising, at no extra pay.", k: "Has a broad scope because the fields are expressly listed." }],
    moment: [
      { z: "The Café acquires the rights before it accepts and pays for the film. If it does not pay, the Contractor has a claim for payment, but the rights have already passed.", k: "May use the film immediately, even if it does not accept it." },
      { z: "This is the statutory rule for a transfer of rights where the contract says nothing else. The law has no such rule for licences. The Café may use the film before paying.", k: "Uses the film immediately after accepting it." },
      { z: "Until the Café pays, publishing the film infringes the Contractor's rights. This gives them leverage if payment is late.", k: "Must pay before it can lawfully publish the films." }],
    zalezne: [
      { z: "“Adapt” sounds technical, but shortening a film or changing its music interferes with the film. Depending on how far it goes, the law treats it as a change to the work or as an adaptation of it, and in both cases it may not be done without the author's consent. This term gives that consent in advance, also for anyone the Café commissions.", k: "May change the films without asking for consent." },
      { z: "The consent covers only technical changes. Shortening a film or adding new music requires the Contractor's consent.", k: "May crop the frame and add subtitles, but cannot shorten a film for an advert without asking." },
      { z: "Changes to the film require the Contractor's consent. This is also the case when the contract says nothing, even when all economic rights are transferred. Without consent, only changes required by obvious necessity may be made.", k: "Has to agree every change other than an obviously necessary one, which slows down publication." }],
    autorstwo: [
      { z: "An author may decide that a work will be made available without their name, and this term does exactly that, although it reads like ordinary brand practice. Viewers will not know who made the films, although the Contractor remains the author and may say so.", k: "The films look as if the Café made them itself." },
      { z: "Builds recognition and wins further clients.", k: "Must remember to credit the author in every post." },
      { z: "The term looks like consent to credit the author, but in practice the Café decides whether the technical conditions allow it. In an advert or on a screen in the café there may be no credit.", k: "Is free to decide when to credit the author." }],
    portfolio: [
      { z: "It sounds like permission, but every use depends on the Café's consent, which it may refuse.", k: "Decides on every showing of the films outside its own channels." },
      { z: "May show the work to future clients. Films that the Café does not publish stay out of the portfolio.", k: "No film will appear outside its channels before release." },
      { z: "May show all the work. Showing a film before it is published may, however, breach the confidentiality term in {@poufnosc}.", k: "The films may appear outside its channels even before release." }],
    kara: [
      { z: "That is PLN 40 for every day and every delayed film, with no upper limit. The penalty is due whether or not the Café suffered any damage. A court may reduce a grossly excessive penalty.", k: "Does not have to prove damage, and the penalty encourages punctuality." },
      { z: "The daily rate is the same, but for the films of one month the penalty will not exceed PLN 200.", k: "Has pressure for punctuality with a predictable cap." },
      { z: "The Café may claim damages but must prove the damage and its amount.", k: "Damage caused by the delay of a single film is hard to prove." }],
    wady: [
      { z: "The contract does not say when a film fails to conform, and the Café may give instructions on content. Refusal means making the film again within 3 days. There is no limit on the number of refusals.", k: "May demand a new film until it considers it acceptable." },
      { z: "They fix only what departs from the schedule and the instructions given before filming, and they know what to fix.", k: "Gets corrections, but cannot demand changes it did not mention before filming." },
      { z: "The contract does not say how to set the amount corresponding to the defect, so the Café makes the first assessment. Each film is worth PLN 100 of the fee.", k: "May pay less without waiting for corrections." }],
    wypowiedzenie: [
      { z: "The term looks symmetrical, but on termination payment covers only accepted films. Films handed over but not yet accepted remain unpaid. Without such a term the mandator would pay part of the fee for the work done so far. The parties may change that, but the Contractor cannot waive pay at the minimum hourly rate for the hours worked.", k: "Settles only for what it has accepted." },
      { z: "Usually they still have at least one month of work and pay after notice, unless the Café terminates immediately because of a breach.", k: "Has time to find someone new." },
      { z: "Without good cause they cannot leave until all films are handed over. The Café is bound too. What counts as good cause may be disputable.", k: "Is sure to get all the films, but is bound as well." },
      { z: "Either party may terminate at any time. If the Café terminates, it pays part of the fee for the work done so far, not only for accepted films. Reimbursement of expenses may be disputable, because under {@koszty} the fee covers all costs. A party that terminates without good cause is liable for damage.", k: "May end the cooperation at once, paying for what has been done, and if there is no good cause, also damages." }]
  };

  var F_EN = {
    przedmiot: { n: "There are no points for this term, because on its own it does not shift risk to the Contractor.", c: "It states the number of films, the term and how the schedule is set. The contract is called a mandate contract, but what kind of contract it really is depends on its content, and since the films are specific results one could also argue that it is a contract for specific work (umowa o dzieło)." },
    wskazowki: { c: "The rules on mandate assume that the mandatary performs the work in the way indicated by the mandator. They may depart from it without consent only if consent cannot be obtained and it can be assumed that the mandator would agree to the change. This term, however, also covers the content of the films, and together with {@wady} it gives the Café influence over whether a film is accepted." },
    gotowosc: { c: "The term looks technical, but it means being on call with one day's notice, including evenings and weekends. A film of an event does not increase the fee, because it counts towards the eight films. If the Contractor cannot come, the film will not be made on time, which triggers the delay terms in § 6. Still, at least the minimum hourly rate is due for every hour, and at PLN 800 a month that covers about 25 hours of work." },
    koszty: { c: "Without such a term the mandator reimburses expenses that the mandatary incurred to perform the mandate properly. Here there is no reimbursement, so music licences, props or travel to events reduce the real pay." },
    przyjecie: { c: "The term sounds convenient, but the contract sets no deadline for acceptance. If the Café neither publishes the film nor says anything, the law treats the film as accepted only after six months, long after the contract has ended. Payment, the moment the rights pass and the settlement on termination may all depend on acceptance." },
    materialy: { c: "Handing over files means handing over copies, which on its own does not transfer copyright. The Café does, however, get material from which it can assemble further films, and how far it may do so depends on the terms in § 4 on rights and changes." },
    kwota: { n: "There are no points for this term, because the exercise does not assess the amount of the fee and the law protects the minimum hourly rate.", c: "Under a mandate contract at least the minimum hourly rate is due for every hour, PLN 31.40 gross in 2026. At PLN 800 a month that covers about 25 hours of work, and if there are more hours, at least the minimum rate is due for each of them. This right cannot be waived." },
    wszystko: { c: "Without such a term the author is entitled to separate remuneration for use of the work in each separate field of exploitation. The law allows the parties to agree otherwise, and this term does so. The broader the fields in § 4, the more the Café gets for the same price." },
    godziny: { n: "This term also protects the Contractor.", c: "A mandate contract should set out how the number of hours is confirmed, and this term does so. The summary of hours makes it possible to check whether PLN 800 a month falls below the minimum hourly rate." },
    wczesniejsze: { c: "The first sentence sounds like permission, while the second extends section 1 to everything in the film. The Café may argue that the Contractor's own intro or graphics used in a film fall within the transfer or licence, without separate payment. The law requires an express term to transfer rights, so a stand-alone intro most likely stays with the Contractor, but a dispute about it is real." },
    osobisteprawa: { c: "Moral rights cannot be transferred or waived, so the term does not take them away. It is meant, however, to oblige the Contractor not to rely on them, for example when the Café changes a film or leaves out the Contractor's name. How far such an undertaking reaches and whether it is fully binding is disputed." },
    gwarancja: { c: "A third party may still claim payment from the Café, but holding the Café harmless means that the Contractor must ensure the Café bears no cost as a result. If someone makes a claim, for example over music or graphics, the cost falls on the Contractor. The term has no upper limit." },
    wizerunek: { n: "There are no points for this term, because it places the duty to collect consents on the Café.", c: "Disseminating a person's image generally requires the consent of the person shown. The term places the duty to collect consents on the Café and lets the Contractor refuse to film. It is worth reading together with {@gwarancja}, however, because the statement that the films do not infringe third-party rights also covers the image of people in the films." },
    poufnosc: { c: "The term covers only non-public information and has a fixed duration. It is broad, however, because it covers all non-public information about the Café, and a film before publication may also be information about a planned promotion. A breach carries the penalty in {@karaNDA}." },
    karaNDA: { c: "The penalty is PLN 2,400, as much as the whole fee, and is due regardless of the amount of damage. Under the general rules a penalty replaces damages, and the second sentence may be read as consent to claim damages above the penalty. The term does not say whether the penalty is due for each breach separately. A grossly excessive penalty can be reduced, but a court decides." },
    konkurencja: { c: "A post-contract non-compete clause for which the Contractor receives nothing. The Civil Code does not regulate non-compete clauses in mandate contracts. The Supreme Court of Poland has assessed an unpaid post-contract non-compete in different ways, in older case law as contrary to the principles of community life, in more recent case law as permissible. For employees, the Labour Code requires compensation for such a clause." },
    formaty: { c: "Ideas and concepts are not protected by copyright, only the way they are expressed is. This term, however, creates a contractual obligation, so using the same idea for a film for another client may breach the contract even though it does not infringe copyright. The ban has no time limit, and the words “concept” and “format” are vague." },
    straty: { c: "Under the general rules a debtor is not liable if non-performance results from circumstances for which they are not responsible. This term leaves an exemption only for force majeure, and a debtor may accept wider liability in the contract, although a court might read such a general term narrowly. Ordinary obstacles, such as illness or a broken phone, may not be treated as force majeure." },
    rozwiazanie: { c: "The term does not distinguish minor breaches from serious ones. On its wording, a one-day delay with one film is enough for the Café to end the cooperation overnight. The Contractor has a similar right only if payment is late ({@zaplataRozw}), and under the rules on mandate may terminate for good cause." },
    sprzet: { n: "This term protects the Contractor.", c: "The term places on the Café the risk of damage during filming on its premises, including damage caused by guests." },
    zaplataRozw: { n: "This term protects the Contractor.", c: "The term gives the Contractor a way out if the Café does not pay. It is narrow, however, compared with {@rozwiazanie}, which lets the Café terminate for any breach." },
    pismo: { n: "There are no points for this term, because it works the same way for both parties.", c: "Oral promises or arrangements by email or messenger, such as “we will pay extra for additional films”, will not change the contract, because written form requires a handwritten signature or a qualified electronic signature." }
  };

  /* tytuły i treści w tej samej kolejności co tablica C */
  var C_EN = [
    ["A second person on the film and rights", "The term on performance allows another person to work on the film, and if their contribution is creative, they become a co-author. The Contractor disposes of the rights to the whole films, but may have no rights to the part created by someone else unless they acquire them in a contract with that person."],
    ["Statement on rights and holding harmless", "The Contractor states in {@ai} that they hold the rights to the whole films and in {@gwarancja} holds the Café harmless. If part of a film was generated by AI, both terms may turn against them."],
    ["Liability for AI and holding harmless", "Under {@ai} the Contractor is liable for AI-generated elements, and under {@gwarancja} holds the Café harmless. Both terms direct the cost of any claims to the Contractor."],
    ["The “all known fields” formula", "A contract that does not list the fields of exploitation leaves both parties unsure what has actually passed or what the licence allows. The Café risks having less than it paid for, and the Contractor risks a dispute."],
    ["A licence with no word on exclusivity", "If the Café wants the films to be its alone, a non-exclusive licence does not give it that. After five years the licence expires, and it covers only Poland, because the contract sets neither its duration nor its territory."],
    ["Acceptance in the Café's hands", "Payment depends on acceptance of the films, and under {@przyjecie} acceptance happens by publication or a statement from the Café, with no deadline. Until the Café accepts one film, the payment period for the agreed sum for the whole month does not start, and the law treats the film as accepted only after six months of silence. The Café must pay the part corresponding to the minimum hourly rate every month."],
    ["Rights pass, payment does not", "The rights pass when the file is handed over, and on termination the Café pays only for accepted films. On the wording of the contract, films handed over but not accepted stay with the Café together with the rights, without payment of the agreed sum."],
    ["Use before payment", "The Café acquires the rights when the files are handed over and may publish the films for three months before paying the agreed sum."],
    ["Rights after payment, payment at the end", "The rights pass only after payment, and the agreed sum is paid after the contract ends. Throughout the contract the Café cannot lawfully publish the films, so the terms contradict the purpose of the contract."],
    ["Acceptance decides both rights and payment", "Both the moment the rights pass and the payment date depend on acceptance, and acceptance depends on the Café."],
    ["Rights on acceptance, payment at the end", "The rights pass when a film is accepted, while the agreed sum is paid only after the contract ends, so the Café may use accepted films throughout the contract before paying."],
    ["Unlimited penalty and filming on call", "The penalty grows for every film and every day with no upper limit, and {@gotowosc} lets the Café call the Contractor to film with one day's notice."],
    ["Penalty and damages", "Under the general rules a contractual penalty replaces damages, and damages above the penalty may be claimed if the parties so agreed. {@straty} separately provides for liability for damage caused by delay. Whether this means consent to damages above the penalty would be decided by a court interpreting the contract."],
    ["General rules, with an exception", "There is no penalty, but {@straty} remains. The Contractor is liable for damage caused by delay in all cases except force majeure, which is wider than under the general rules."],
    ["Refusal to accept and the penalty", "After a refusal to accept, the Contractor has 3 days to make a new film. The contract does not say whether the delay penalty is already running during that time, so this may be disputable."],
    ["Instructions and refusal to accept", "Under {@wskazowki} the Café may give instructions on content, and it may treat a film that does not follow them as not conforming to the contract. Together these terms give it wide latitude to demand new films."],
    ["Changes and moral rights", "The Café may change the length, subtitles and music, also through others, and {@osobisteprawa} is meant to oblige the Contractor not to rely on moral rights if they object to the changes."],
    ["Work without a trace", "The films may be published without the author's name, and showing them in a portfolio depends on the Café's consent. After three months of work the Contractor may have nothing to show future clients, and {@konkurencja} and {@formaty} further restrict their work for others."],
    ["Portfolio and confidentiality", "The Contractor may show the films in a portfolio, but a film before publication may be information about a planned promotion. Showing it too early may breach {@poufnosc}, which carries a penalty of PLN 2,400."],
    ["Bound by the contract and immediate termination", "The parties cannot give notice before the last film, but {@rozwiazanie} lets the Café terminate immediately for any breach. The Contractor has such a way out only if payment is late and for good cause."],
    ["Own intro in the transfer", "With a transfer of rights, the Café may argue under {@wczesniejsze} that the transfer also covers earlier elements used in the films, such as an intro."],
    ["Personal performance and force majeure", "The contract does not provide for a substitute, and under {@straty} only force majeure releases the Contractor from liability for delay. Whether illness would count as force majeure and whether it allows the work to be handed to someone else may be disputable."]
  ];

  function scenEN(S) {
    var out = [], t = "";
    if (S.kara === 0) t = "Under the contract the penalty would be PLN 40 for every day and every film, that is PLN 640 for two films eight days late, which is more than three quarters of the monthly fee. The Contractor may argue that the delay resulted from illness, for which they are not responsible, and the Café that {@straty} releases them only in the case of force majeure. The outcome would be disputable.";
    if (S.kara === 1) t = "Under the contract the penalty would be PLN 640, but the cap limits it to PLN 200. Whether the penalty is due when the delay is caused by illness would be disputable.";
    if (S.kara === 2) t = "There is no penalty. The Café may claim damages if it proves them, and {@straty} releases the Contractor only in the case of force majeure.";
    t += " Under {@rozwiazanie} the Café may also terminate the contract with immediate effect.";
    if (S.osobiste === 0) t += " The Contractor could hand the editing to someone else, but had to do the filming personally.";
    if (S.osobiste === 1) t += " The contract does not provide for a substitute, so handing the work to someone else during illness would be disputable.";
    if (S.osobiste === 2) t += " The Contractor could appoint a substitute and notify the Café, which would limit their liability to choosing the substitute with due care.";
    out.push(["The Contractor falls ill and hands over two films of the second month eight days late.", t]);

    var u = "";
    if (S.wypowiedzenie === 0) u = "The contract ends after two weeks. The films of the second month have not been accepted, because under {@przyjecie} acceptance happens by publication or a statement, so on the wording of the contract they are not paid for. The Contractor may, however, claim at least pay at the minimum hourly rate for the hours worked, and whether the Café could make payment depend on its own decision to accept would be decided by a court.";
    if (S.wypowiedzenie === 1) u = "The contract ends at the earliest at the end of the following calendar month, so work and pay continue for at least another month.";
    if (S.wypowiedzenie === 2) u = "The Café cannot give notice before the last film without good cause. It may, however, terminate immediately under {@rozwiazanie} if a breach occurs.";
    if (S.wypowiedzenie === 3) u = "The Café may give notice at any time, but it pays part of the fee for the work done so far, including films not accepted, and without good cause it is also liable for damage.";
    if (S.platnosc === 0 || S.platnosc === 3) u += " The payment period for the agreed sum for the second month runs from acceptance of the films, which has not happened.";
    if (S.platnosc === 1) u += " The payment period for the second month runs from delivery of the bill, regardless of acceptance.";
    if (S.platnosc === 2) u += " The agreed sum was to be paid 30 days after the contract ends, but the Café had to pay the part at the minimum hourly rate every month.";
    if (S.moment === 0) u += " The rights to the films passed when the files were handed over, so the Café may publish them even after the parties part ways.";
    if (S.moment === 1) u += " The films were not accepted, so the rights did not pass. If the Café publishes them, however, publication means acceptance under {@przyjecie}.";
    if (S.moment === 2) u += " The rights pass on payment, so without paying the Café cannot lawfully publish the films.";
    out.push(["The Café receives all films of the second month, does not publish them and gives notice of termination.", u]);

    var r = "";
    if (S.pola === 0) r = "The contract expressly mentions only the internet, so whether it covers an advert at a bus stop is disputable.";
    if (S.pola === 1) r = "An advert at a bus stop is outside the fields of exploitation, so the Café needs new consent from the Contractor.";
    if (S.pola === 2) r = "The fields are listed expressly, but outdoor advertising is not among them, so the Café needs new consent from the Contractor.";
    if (S.pola === 3) r = "Outdoor advertising is among the listed fields, so this use is covered by the contract.";
    if (S.zalezne === 0) r += " Shortening the film falls within the consent to adapt it, also when the agency does it.";
    if (S.zalezne === 1) r += " Shortening goes beyond changing the format and subtitles, so it requires the Contractor's consent.";
    if (S.zalezne === 2) r += " Shortening requires the Contractor's consent.";
    if (S.forma >= 1) r += " With a licence, including an exclusive one, authorising another person to use the film requires consent in the contract, and this contract contains none, which may matter when working with an agency.";
    if (S.forma === 2) r += " The licence is also non-exclusive, so copyright does not prevent licensing the same film to others, although a film featuring the Café's brand and guests would be hard to use elsewhere.";
    if (S.autorstwo === 1) r += " The Café undertook to credit the author in the post description, and an advert at a bus stop has no such description.";
    if (S.autorstwo === 2) r += " Credit depends on technical conditions, so there may be none on a bus-stop screen.";
    out.push(["The Café shortens one film and gives it to an agency, which shows it in an advert at a bus stop.", r]);

    var m = "The rights owner may claim payment from the Café. Under {@koszty} music licence costs are included in the Contractor's fee, and under {@gwarancja} the Contractor holds the Café harmless, so the Café will claim the amount from the Contractor, with no upper limit.";
    if (S.zalezne === 0) m += " If the music was changed by the Café or an agency when adapting the film, shifting the cost to the Contractor would be disputable.";
    if (S.ai === 0) m += " The statement in {@ai} about rights to the whole films adds to the Contractor's burden.";
    if (S.ai === 3) m += " Under {@ai} the Contractor is also liable for AI-generated elements.";
    out.push(["The owner of the rights to the music in one film makes a claim against the Café.", m]);

    var n = "The non-compete in {@konkurencja} lasts six months, so this job falls within it. The validity of such an unpaid clause has been assessed differently in case law. Even after six months, {@formaty} does not allow the Contractor to use concepts and formats developed for the Café.";
    if (S.portfolio === 0) n += " Showing excerpts of the films in a portfolio requires the Café's consent.";
    if (S.portfolio === 1) n += " They may show the films the Café has published.";
    if (S.portfolio === 2) n += " They may show the films, as long as they do not disclose confidential information.";
    if (S.forma === 0) n += " The rights to the films passed to the Café, and under {@wczesniejsze} the Café may argue that this includes the intro used in the films.";
    if (S.forma === 2) n += " The licence is non-exclusive, so they may license the same films to another café, as long as they do not breach the non-compete in {@konkurencja}.";
    out.push(["A month after the contract ends, another café in Poznań offers the Contractor a job and wants to see their films.", n]);
    return out;
  }

  /* napisy podsumowania */
  var ST = {
    pl: {
      tytul: "Co wynika z tej wersji umowy", bilans: "Bilans Zleceniobiorcy", zMax: function (m) { return "z " + m + " możliwych punktów"; },
      zaZm: "Za zmiany", zaFl: "Za flagi", zm: "Zmiany", fl: "Flagi", pkt: "pkt",
      wyjasn: function (m) { return "Punkty pokazują, o ile zmiana albo flaga poprawia położenie Zleceniobiorcy w porównaniu z projektem Kawiarni. Zmiana, która jedną korzyść wymienia na inną, ma 0 punktów, a zmiana, która pogarsza jego położenie, ma punkty ujemne. Flaga daje od 1 do 3 punktów, zależnie od tego, jak poważne są skutki zapisu. Najwyższy możliwy bilans to " + m + " punktów."; },
      wyslalo: function (n) { return "Wysłane umowy " + n; }, mediana: "Mediana grupy", najw: "Najwyższy wynik", przecinek: true,
      negocjacje: "Rozwiązania do negocjacji", zmieniono: function (a, b) { return "Zmieniono " + a + " z " + b + " propozycji Kawiarni"; },
      zmienione: "zmienione", propozycja: "propozycja Kawiarni", dlaZ: "Dla Zleceniobiorcy", dlaK: "Dla Kawiarni",
      razem: "Zapisy, które działają razem", jesli: "Co się stanie, jeśli", oznaczone: "Zapisy stałe oznaczone flagą", brak: "Żaden zapis nie został oznaczony.",
      notatka: "Notatka: ", inne: "Inne zapisy stałe o poważnych skutkach", ozn: function (a, b) { return "Oznaczone flagą " + a + " z " + b; },
      tylko: function (f) { return "Flagi są tylko " + f + ", więc wszystkich takich zapisów nie da się oznaczyć."; }, wszystkie: "Wszystkie takie zapisy mają flagę.",
      sprawdz: "Zapisy stałe do sprawdzenia"
    },
    en: {
      tytul: "What this version of the contract means", bilans: "Contractor's score", zMax: function (m) { return "out of " + m + " possible points"; },
      zaZm: "For changes", zaFl: "For flags", zm: "Changes", fl: "Flags", pkt: "pts",
      wyjasn: function (m) { return "Points show how much a change or a flag improves the Contractor's position compared with the Café's draft. A change that trades one advantage for another scores 0 points, and a change that makes their position worse scores negative points. A flag scores 1 to 3 points, depending on how serious the consequences of the term are. The highest possible score is " + m + " points."; },
      wyslalo: function (n) { return "Contracts sent " + n; }, mediana: "Group median", najw: "Highest score", przecinek: false,
      negocjacje: "Terms under negotiation", zmieniono: function (a, b) { return "Changed " + a + " of the Café's " + b + " proposals"; },
      zmienione: "changed", propozycja: "Café's proposal", dlaZ: "For the Contractor", dlaK: "For the Café",
      razem: "Terms that work together", jesli: "What happens if", oznaczone: "Flagged fixed terms", brak: "No term was flagged.",
      notatka: "Note: ", inne: "Other fixed terms with serious consequences", ozn: function (a, b) { return "Flagged " + a + " of " + b; },
      tylko: function (f) { return "There are only " + f + " flags, so not all such terms can be flagged."; }, wszystkie: "All such terms are flagged.",
      sprawdz: "Fixed terms worth checking"
    }
  };

  /* ---------- podsumowanie: ctx z umowa.js */
  function podsumowanie(x) {
    var EN = x.lang === "en", L = ST[EN ? "en" : "pl"], KK = EN ? K_EN : K;
    var S = x.S, FL = x.FL, P = x.P, R = x.refs, e = x.esc, W = x.punkty;
    var h = function (id, i) { return S[id] === i; };
    var pkt = function (n) { return (n > 0 ? "+" + n : n < 0 ? "\u2212" + Math.abs(n) : "0") + " " + L.pkt; };
    var cyt = function (id) { return "<q><b>" + e(x.ref(id)) + ".</b> " + e(x.tekst(id)) + "</q>"; };
    var fn = function (id) { return EN ? F_EN[id].n : F[id].n; }, fc = function (id) { return EN ? F_EN[id].c : F[id].c; };
    var zm = x.PICK_IDS.filter(function (id) { return S[id] !== P[id].d; }).length;
    var o = '<h2 class="uk-rh" tabindex="-1">' + e(L.tytul) + "</h2>";
    if (W) {
      o += "<h3>" + e(L.bilans) + "</h3>" +
        '<div class="uk-bilans"><b>' + W.punkty + "</b><span>" + e(L.zMax(W.max)) + "</span></div>" +
        '<div class="uk-count"><span>' + e(L.zaZm) + " " + pkt(W.punktyZmiany) + "</span><span>" + e(L.zaFl) + " " + pkt(W.punktyFlagi) + "</span><span>" + e(L.zm) + " " + W.zmiany + "/" + x.limitZmian + "</span><span>" + e(L.fl) + " " + W.flagi + "/" + x.limitFlag + "</span></div>" +
        "<p>" + e(L.wyjasn(W.max)) + "</p>";
      var g = x.grupa;
      if (g && g.n) {
        var med = L.przecinek ? String(g.mediana).replace(".", ",") : String(g.mediana);
        o += '<div class="uk-count"><span>' + e(L.wyslalo(g.n)) + "</span><span>" + e(L.mediana) + " " + med + "</span><span>" + e(L.najw) + " " + g.max + "</span></div>";
        if (g.ranking && g.ranking.length) o += '<ol class="uk-rank">' + g.ranking.map(function (r) { return "<li><span>" + e(r.nick) + "</span><b>" + r.punkty + "</b></li>"; }).join("") + "</ol>";
      }
    }
    o += "<h3>" + e(L.negocjacje) + "</h3>" + '<div class="uk-count"><span>' + e(L.zmieniono(zm, x.PICK_IDS.length)) + "</span></div>";
    x.PICK_IDS.forEach(function (id) {
      var v = S[id], own = v !== P[id].d, c = KK[id][v];
      o += '<div class="uk-item"><div class="uk-hd">' + (W && own ? '<i class="' + (PT[id][v] < 0 ? "uk-neg" : "") + '">' + pkt(PT[id][v]) + "</i>" : "") + e(P[id].t) + ' <span class="uk-ref">' + e(x.ref(id)) + "</span>" +
        '<em class="' + (own ? "uk-zm" : "") + '">' + e(own ? L.zmienione : L.propozycja) + "</em><span>" + e(P[id].o[v]) + "</span></div>" +
        '<div class="uk-two"><div class="uk-z"><b>' + e(L.dlaZ) + "</b>" + e(R(c.z)) + '</div><div class="uk-k"><b>' + e(L.dlaK) + "</b>" + e(R(c.k)) + "</div></div></div>";
    });
    var cs = [];
    C.forEach(function (c, i) { var ok; try { ok = c[0](S, h); } catch (er) { ok = false; } if (ok) cs.push(EN ? C_EN[i] : [c[1], c[2]]); });
    if (cs.length) o += "<h3>" + e(L.razem) + "</h3>" + cs.map(function (c) { return '<div class="uk-note"><b>' + e(c[0]) + ".</b> " + e(R(c[1])) + "</div>"; }).join("");
    o += "<h3>" + e(L.jesli) + "</h3>" + (EN ? scenEN(S) : scen(S)).map(function (s) { return '<div class="uk-scen"><b>' + e(s[0]) + "</b>" + e(R(s[1])) + "</div>"; }).join("");
    var flagged = x.FIX_IDS.filter(function (id) { return FL[id]; });
    o += "<h3>" + e(L.oznaczone) + "</h3>";
    if (!flagged.length) o += "<p>" + e(L.brak) + "</p>";
    flagged.forEach(function (id) {
      var f = F[id];
      o += '<div class="uk-flagc' + (f.r === 0 ? " uk-zero" : "") + '">' + (W ? '<i class="uk-pt">' + pkt(FW[id] || 0) + "</i>" : "") + cyt(id) +
        (fn(id) ? "<b>" + e(fn(id)) + "</b> " : "") + e(R(fc(id))) + (x.WHY[id] ? '<span class="uk-own">' + e(L.notatka) + e(x.WHY[id]) + "</span>" : "") + "</div>";
    });
    var serious = x.FIX_IDS.filter(function (id) { return F[id].r === 2; }), missed = serious.filter(function (id) { return !FL[id]; });
    o += "<h3>" + e(L.inne) + "</h3>" +
      '<div class="uk-count"><span>' + e(L.ozn(serious.length - missed.length, serious.length)) + "</span></div>" +
      "<p>" + e(L.tylko(x.limitFlag)) + "</p>";
    if (!missed.length) o += "<p>" + e(L.wszystkie) + "</p>";
    missed.forEach(function (id) { o += '<div class="uk-flagc uk-plain">' + cyt(id) + e(R(fc(id))) + "</div>"; });
    var mild = x.FIX_IDS.filter(function (id) { return F[id].r === 1 && !FL[id]; });
    if (mild.length) o += "<h3>" + e(L.sprawdz) + "</h3>" + mild.map(function (id) { return '<div class="uk-flagc uk-mild">' + cyt(id) + e(R(fc(id))) + "</div>"; }).join("");
    return o;
  }

  window.UmowaReelsKlucz = { wersja: 2, K: K, F: F, PT: PT, FW: FW, C: C, scen: scen, K_EN: K_EN, F_EN: F_EN, C_EN: C_EN, scenEN: scenEN, podsumowanie: podsumowanie };
})();
