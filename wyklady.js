/* Pytania do wykładów. Każdy wykład to osobny wpis w WYKLADY.
   Blok w trybie "razem" otwiera wszystkie pytania naraz (ankieta),
   blok w trybie "po-kolei" ma bramkę przed każdym pytaniem.
   correct to numery poprawnych odpowiedzi liczone od zera, pusta lista oznacza pytanie bez poprawnej odpowiedzi.
   Identyfikatory (id) pisz tylko małymi literami, cyframi i podkreślnikiem. */
window.WYKLADY = {
  wolnosc_slowa: {
    title: "Wolność słowa i propaganda obliczeniowa",
    subtitle: "Prawo · wykład",
    image: "img/cover.jpg",
    blocks: [
      {
        id: "prawda", title: "Czy to prawda?", mode: "razem", image: "img/prawda.jpg",
        lead: "Dziewięć zdań. Przy każdym zaznacz, czy jest prawdziwe. Odpowiadaj od razu, bez sprawdzania w sieci.",
        questions: [
          { id: "p1", text: "Szczepionki mRNA przeciw COVID-19 zmieniają DNA człowieka.", options: ["Prawda", "Fałsz"], correct: [1],
            explain: "mRNA działa w cytoplazmie i nie wchodzi do jądra komórki, w którym jest DNA człowieka." },
          { id: "p2", text: "Rosja chciała wejść do NATO, ale Zachód się nie zgodził.", options: ["Prawda", "Fałsz"], correct: [1],
            explain: "W 2000 Putin mówił o członkostwie tylko „jako równy partner”. Wersja o odmowie stawała się wyraźniejsza z każdym kolejnym powtórzeniem." },
          { id: "p3", text: "Unia Europejska nakazała dodawać owady do żywności.", options: ["Prawda", "Fałsz"], correct: [1],
            explain: "UE zezwala na wybrane owady jako nową żywność. Żaden przepis nie nakazuje ich dodawania, a skład musi być na etykiecie." },
          { id: "p4", text: "W Polsce jest dziś mniej lasów niż 30 lat temu.", options: ["Prawda", "Fałsz"], correct: [1],
            explain: "Według GUS lasy zajmowały 28,1 procent kraju w 1996 i 29,6 procent w 2025. Pozyskanie drewna w tym czasie wzrosło." },
          { id: "p5", text: "Odsetek ludzi w skrajnym ubóstwie jest dziś wyższy niż w 1990.", options: ["Prawda", "Fałsz"], correct: [1],
            explain: "Według Banku Światowego (granica 3 dolarów dziennie) było to 44 procent w 1990 i około 10 procent w 2025." },
          { id: "p6", text: "Na polskich drogach ginie dziś więcej ludzi niż 20 lat temu.", options: ["Prawda", "Fałsz"], correct: [1],
            explain: "W 2025 zginęło 1660 osób, najmniej w historii pomiarów Policji." },
          { id: "p7", text: "Najwięcej książek w Polsce czytają osoby starsze.", options: ["Prawda", "Fałsz"], correct: [1],
            explain: "Według Biblioteki Narodowej w 2025 przynajmniej jedną książkę przeczytało 56 procent osób w wieku 15–18 lat i 28 procent osób powyżej 70 lat." },
          { id: "p8", text: "W Polsce popełnia się dziś więcej zabójstw niż 20 lat temu.", options: ["Prawda", "Fałsz"], correct: [1],
            explain: "Zabójstw było 1121 w 1999, 729 w 2009 i 503 w 2024." },
          { id: "p9", text: "Za przeciętną pensję można dziś kupić mniej niż 20 lat temu.", options: ["Prawda", "Fałsz"], correct: [1],
            explain: "Od 2005 do 2025 przeciętne wynagrodzenie wzrosło 3,7 raza, a ceny około 2 razy. Wyjątkiem są mieszkania w dużych miastach." }
        ]
      },
      {
        id: "zagrywki", title: "Nazwij zagrywkę", mode: "po-kolei", image: "img/zagrywki.jpg",
        lead: "Przy każdym wpisie wybierz jedną zagrywkę.",
        questions: [
          { id: "z1", sub: "Elon Musk, X · 4.08.2024", text: "Pod nagraniem z zamieszek w Liverpoolu „Wojna domowa jest nieunikniona”",
            options: ["Odwrócenie ciężaru dowodu", "Prognoza podana jako pewność", "Cytat, którego nie było", "Prawdziwe nagranie, fałszywy kontekst"], correct: [1],
            explain: "Słowo „nieunikniona” zamienia możliwość w konieczność." },
          { id: "z2", sub: "Wpis na Facebooku · 8.12.2024", text: "„Trzaskowski na zakończenie konwencji w Gliwicach krzyknął »zwyciężymy«, odwrócił się do… pustych krzeseł”",
            options: ["Odwrócenie ciężaru dowodu", "Prognoza podana jako pewność", "Cytat, którego nie było", "Prawdziwe nagranie, fałszywy kontekst"], correct: [3],
            explain: "Według Demagogu osoby z komitetu poparcia zostały poproszone na scenę. Kadry są prawdziwe, kontekst fałszywy." },
          { id: "z3", sub: "Strona CDC, USA · 19.11.2025", text: "Zdanie „szczepionki nie powodują autyzmu” nie jest oparte na dowodach, bo badania nie wykluczyły takiej możliwości",
            options: ["Odwrócenie ciężaru dowodu", "Prognoza podana jako pewność", "Cytat, którego nie było", "Prawdziwe nagranie, fałszywy kontekst"], correct: [0],
            explain: "Brak wykluczenia zostaje przedstawiony jako dowód, że ryzyko istnieje." },
          { id: "z4", sub: "Marcin Kierwiński, X · 28.05.2025", text: "„»Onet przestanie istnieć« – Czarnek atakuje dziennikarzy w Radiu ZET”",
            options: ["Odwrócenie ciężaru dowodu", "Prognoza podana jako pewność", "Cytat, którego nie było", "Prawdziwe nagranie, fałszywy kontekst"], correct: [2],
            explain: "Według Demagogu Przemysław Czarnek tego nie powiedział. Cudzysłów nadaje słowom pozór cytatu." }
        ]
      },
      {
        id: "narracje", title: "Rosja i NATO", mode: "po-kolei", image: "img/narracje.jpg",
        lead: "Pięć wersji tej samej rozmowy Putina z Clintonem z 2000 roku.",
        questions: [
          { id: "n1", text: "Która wersja jest najstarsza?",
            options: ["„Myślę, że tak”, a wieczorem „teraz to niemożliwe”", "„Czemu nie, jeśli jako równy partner”", "Dwie odmowy „i to od progu”", "„Clinton powiedział »Czemu nie?«. Delegacja się zdenerwowała”", "Odpowiedź Clintona była „powściągliwa”"],
            correct: [1], explain: "Kolejność to B 2000, D 2017, E 2022, A 2024, C 2025. Im późniejsza wersja, tym wyraźniejsza odmowa." }
        ]
      },
      {
        id: "wykres", title: "Dane, które same manipulują", mode: "po-kolei", image: "img/wykres.jpg",
        lead: "Spójrz na ekran.",
        questions: [
          { id: "w1", text: "Gdzie jest więcej przypadków COVID-19?", image: "img/wykres-zagadka.jpg",
            options: ["W Polsce", "W Hiszpanii", "Nie da się tego ocenić"], correct: [1],
            explain: "Oba wykresy mają te same liczby z 17 maja 2020. Hiszpania około 50 tys., Polska około 10 tys. Wykres A ma dwie osie o skalach różnych dziesięciokrotnie." }
        ]
      },
      {
        id: "panstwa", title: "Które to państwo?", mode: "po-kolei", image: "img/panstwa.jpg",
        lead: "Kuba, Chiny, Brazylia czy Polska?",
        questions: [
          { id: "s1", sub: "Blokada stron z niejawną listą", text: "Służba składa wniosek, a operatorzy blokują kilkanaście serwisów. Lista blokad jest niejawna.",
            options: ["Polska", "Kuba", "Brazylia", "Chiny"], correct: [0], explain: "Polska, 2022, wnioski ABW." },
          { id: "s2", sub: "Komunikatory wyłączone", text: "Dzień po protestach w wielu miastach przestają działać WhatsApp, Telegram i Signal.",
            options: ["Polska", "Kuba", "Brazylia", "Chiny"], correct: [1], explain: "Kuba, 12 lipca 2021." },
          { id: "s3", sub: "Cała platforma niedostępna", text: "Serwis X nie działa w całym kraju przez ponad pięć tygodni.",
            options: ["Polska", "Kuba", "Brazylia", "Chiny"], correct: [2], explain: "Brazylia, od 30 sierpnia do 8 października 2024." },
          { id: "s4", sub: "Obowiązkowe oznaczanie treści AI", text: "Każda treść wygenerowana przez AI ma oznaczenie widoczne i ukryte w metadanych.",
            options: ["Polska", "Kuba", "Brazylia", "Chiny"], correct: [3], explain: "Chiny od 1 września 2025. W UE podobny obowiązek dla deepfake’ów od 2 sierpnia 2026." }
        ]
      },
      {
        id: "granica", title: "Gdzie jest granica?", mode: "po-kolei", image: "img/granica.jpg",
        lead: "Kara, inna sankcja czy nic?",
        questions: [
          { id: "g1", sub: "Mówca na marszu · 2022", text: "Żydzi jako „wrogowie Polski zasługujący na śmierć”",
            options: ["Kara z kodeksu karnego", "Inna sankcja", "Tylko krytyka"], correct: [0],
            explain: "Wojciech Olszański, prawomocnie 1,5 roku ograniczenia wolności (Sąd Apelacyjny w Gdańsku, 2.09.2026)." },
          { id: "g2", sub: "Ten sam mówca, ten sam marsz", text: "Sprzeciw wobec ukraińskich flag w przestrzeni publicznej, języka ukraińskiego i dostępu imigrantów do studiów",
            options: ["Kara z kodeksu karnego", "Inna sankcja", "Tylko krytyka"], correct: [2],
            explain: "Według sądu ostra, ale dopuszczalna krytyka faktów." },
          { id: "g3", sub: "Poseł na mównicy Sejmu · kwiecień 2026", text: "„Izrael to nowa III Rzesza i jego flaga powinna wyglądać dokładnie tak”, w ręku kartka z flagą Izraela ze swastyką",
            options: ["Kara z kodeksu karnego", "Inna sankcja", "Tylko krytyka"], correct: [1],
            explain: "Konrad Berkowicz. Marszałek obniżył mu uposażenie o połowę na trzy miesiące i zawiadomił prokuraturę." },
          { id: "g4", sub: "Mistrzyni tenisa · 2019", text: "Start kobiet transpłciowych w sporcie kobiet to „szaleństwo i oszustwo”",
            options: ["Kara z kodeksu karnego", "Inna sankcja", "Tylko krytyka"], correct: [2],
            explain: "Martina Navratilova. Była krytyka, bez sankcji. W 2026 MKOl przyjął zasady bliskie jej postulatowi." },
          { id: "g5", sub: "Liceum · 2023", text: "Nauczyciele nie zwracają się do transpłciowej uczennicy imieniem, którego używa",
            options: ["Kara z kodeksu karnego", "Inna sankcja", "Tylko krytyka"], correct: [1],
            explain: "Sąd Apelacyjny w Rzeszowie, 18.12.2025, naruszenie dóbr osobistych i przeprosiny." },
          { id: "g6", multi: true, text: "Które cechy chroni dziś art. 257 kk? Zaznacz wszystkie.",
            options: ["Narodowość", "Pochodzenie etniczne", "Rasa", "Wyznanie", "Bezwyznaniowość", "Płeć", "Orientacja seksualna", "Wiek", "Niepełnosprawność"],
            correct: [0, 1, 2, 3, 4],
            explain: "Sejm dopisał płeć, orientację seksualną, wiek i niepełnosprawność w marcu 2025, ale TK 30.09.2025 uznał to za niezgodne z Konstytucją, a ustawa nie weszła w życie." }
        ]
      }
    ]
  }
};
