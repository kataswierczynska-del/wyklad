/* Pytania do wykładów. Każdy wykład to osobny wpis w WYKLADY.
   Blok w trybie "razem" otwiera wszystkie pytania naraz (ankieta),
   blok w trybie "po-kolei" pokazuje pytania jedno po drugim.
   correct to numery poprawnych odpowiedzi liczone od zera, pusta lista oznacza pytanie bez poprawnej odpowiedzi.
   noSplit przy pytaniu wyłącza wybrane podziały na grupy (np. ["plec"]).
   reveal: true przy bloku pokazuje studentom poprawną odpowiedź i wyjaśnienie razem z wynikami.
   Identyfikatory (id) pisz tylko małymi literami, cyframi i podkreślnikiem. */
window.WYKLADY = {
  wolnosc_slowa: {
    title: "Wolność słowa i propaganda obliczeniowa",
    subtitle: "Prawo · wykład",
    code: "SLOWO",
    en: { title: "Freedom of speech and computational propaganda", subtitle: "Law · lecture" },
    image: "cover.jpg",
    /* Pytania statystyczne zadawane po wpisaniu nicka. Służą do pokazania wyników w podziale na grupy.
       Opcja „Wolę nie odpowiadać” dopisuje się sama. label to nazwa podziału na przycisku w panelu,
       groups to nazwy grup w wynikach (w tej samej kolejności co options). */
    profile: [
      { id: "serial", en: {"label": "Favourite series", "text": "Which of these series do you like most?", "options": ["Stranger Things", "Bridgerton", "1670", "Other", "I don't watch series"], "groups": ["Stranger Things fans", "Bridgerton fans", "1670 fans", "Other series", "Don't watch series"]}, label: "Ulubiony serial", text: "Który z tych seriali lubisz najbardziej?",
        options: ["Stranger Things", "Bridgerton", "1670", "Inny", "Nie oglądam"],
        groups: ["Fani Stranger Things", "Fani Bridgerton", "Fani 1670", "Inny serial", "Nie oglądają seriali"] },
      { id: "llm", en: {"label": "AI chats", "text": "How often do you use AI chats such as ChatGPT, Claude or Gemini?", "options": ["Every day", "A few times a week", "Less often", "Never"], "groups": ["Every day", "A few times a week", "Less often", "Never"]}, label: "Czaty AI", text: "Jak często używasz czatów AI, takich jak ChatGPT, Claude czy Gemini?",
        options: ["Codziennie", "Kilka razy w tygodniu", "Rzadziej", "Nie używam"],
        groups: ["Codziennie", "Kilka razy w tygodniu", "Rzadziej", "Nie używają"] },
      { id: "plec", en: {"label": "Gender", "text": "Gender", "options": ["Woman", "Man", "Other"], "groups": ["Women", "Men", "Other answer"]}, label: "Płeć", text: "Płeć", options: ["Kobieta", "Mężczyzna", "Inna"], groups: ["Kobiety", "Mężczyźni", "Inna odpowiedź"] }
    ],
    blocks: [
      {
        id: "prawda", en: {"title": "True or false?", "lead": "Nine statements. Mark whether each one is true. Answer right away, without checking online."}, title: "Czy to prawda?", mode: "razem", image: "prawda.jpg",
        lead: "Dziewięć zdań. Przy każdym zaznacz, czy jest prawdziwe. Odpowiadaj od razu, bez sprawdzania w sieci.",
        questions: [
          { id: "p1", en: {"text": "mRNA COVID-19 vaccines change human DNA.", "options": ["True", "False"], "explain": "mRNA works in the cytoplasm and does not enter the cell nucleus, where human DNA is."}, text: "Szczepionki mRNA przeciw COVID-19 zmieniają DNA człowieka.", options: ["Prawda", "Fałsz"], correct: [1],
            explain: "mRNA działa w cytoplazmie i nie wchodzi do jądra komórki, w którym jest DNA człowieka." },
          { id: "p2", en: {"text": "Russia wanted to join NATO, but the West refused.", "options": ["True", "False"], "explain": "In 2000 Putin spoke of membership only “as an equal partner”. The version about a refusal became clearer with each retelling."}, text: "Rosja chciała wejść do NATO, ale Zachód się nie zgodził.", options: ["Prawda", "Fałsz"], correct: [1],
            explain: "W 2000 Putin mówił o członkostwie tylko „jako równy partner”. Wersja o odmowie stawała się wyraźniejsza z każdym kolejnym powtórzeniem." },
          { id: "p3", en: {"text": "The European Union has ordered insects to be added to food.", "options": ["True", "False"], "explain": "The EU allows selected insects as novel food. No rule requires adding them, and they must be listed on the label."}, text: "Unia Europejska nakazała dodawać owady do żywności.", options: ["Prawda", "Fałsz"], correct: [1],
            explain: "UE zezwala na wybrane owady jako nową żywność. Żaden przepis nie nakazuje ich dodawania, a skład musi być na etykiecie." },
          { id: "p4", en: {"text": "Poland has less forest today than 30 years ago.", "options": ["True", "False"], "explain": "According to Statistics Poland (GUS), forests covered 28.1 percent of the country in 1996 and 29.6 percent in 2025. Timber harvesting grew over that period."}, text: "W Polsce jest dziś mniej lasów niż 30 lat temu.", options: ["Prawda", "Fałsz"], correct: [1],
            explain: "Według GUS lasy zajmowały 28,1 procent kraju w 1996 i 29,6 procent w 2025. Pozyskanie drewna w tym czasie wzrosło." },
          { id: "p5", en: {"text": "The share of people in extreme poverty is higher today than in 1990.", "options": ["True", "False"], "explain": "According to the World Bank (3 dollars a day line), it was 44 percent in 1990 and about 10 percent in 2025."}, text: "Odsetek ludzi w skrajnym ubóstwie jest dziś wyższy niż w 1990.", options: ["Prawda", "Fałsz"], correct: [1],
            explain: "Według Banku Światowego (granica 3 dolarów dziennie) było to 44 procent w 1990 i około 10 procent w 2025." },
          { id: "p6", en: {"text": "More people die on Polish roads today than 20 years ago.", "options": ["True", "False"], "explain": "In 2025, 1,660 people died, the lowest number in the history of Polish Police records."}, text: "Na polskich drogach ginie dziś więcej ludzi niż 20 lat temu.", options: ["Prawda", "Fałsz"], correct: [1],
            explain: "W 2025 zginęło 1660 osób, najmniej w historii pomiarów Policji." },
          { id: "p7", en: {"text": "In Poland, older people read the most books.", "options": ["True", "False"], "explain": "According to the National Library of Poland, in 2025 at least one book was read by 56 percent of people aged 15–18 and by 28 percent of people over 70."}, text: "Najwięcej książek w Polsce czytają osoby starsze.", options: ["Prawda", "Fałsz"], correct: [1],
            explain: "Według Biblioteki Narodowej w 2025 przynajmniej jedną książkę przeczytało 56 procent osób w wieku 15–18 lat i 28 procent osób powyżej 70 lat." },
          { id: "p8", en: {"text": "More homicides are committed in Poland today than 20 years ago.", "options": ["True", "False"], "explain": "There were 1,121 homicides in 1999, 729 in 2009 and 503 in 2024."}, text: "W Polsce popełnia się dziś więcej zabójstw niż 20 lat temu.", options: ["Prawda", "Fałsz"], correct: [1],
            explain: "Zabójstw było 1121 w 1999, 729 w 2009 i 503 w 2024." },
          { id: "p9", en: {"text": "An average salary buys less today than 20 years ago.", "options": ["True", "False"], "explain": "From 2005 to 2025 the average salary in Poland grew 3.7 times and prices about 2 times. Flats in big cities are the exception."}, text: "Za przeciętną pensję można dziś kupić mniej niż 20 lat temu.", options: ["Prawda", "Fałsz"], correct: [1],
            explain: "Od 2005 do 2025 przeciętne wynagrodzenie wzrosło 3,7 raza, a ceny około 2 razy. Wyjątkiem są mieszkania w dużych miastach." }
        ]
      },
      {
        id: "zagrywki", en: {"title": "Name the trick", "lead": "For each post, choose one trick."}, title: "Nazwij zagrywkę", mode: "po-kolei", image: "zagrywki.jpg",
        lead: "Przy każdym wpisie wybierz jedną zagrywkę.",
        questions: [
          { id: "z1", en: {"sub": "Elon Musk, X · 4.08.2024", "text": "Under a video of riots in the United Kingdom: “Civil war is inevitable”", "explain": "The word “inevitable” turns a possibility into a certainty.", "options": ["Reversing the burden of proof", "Forecast presented as certainty", "Shortened or distorted quote", "Real footage, false context"]}, sub: "Elon Musk, X · 4.08.2024", text: "Pod nagraniem z zamieszek w Wielkiej Brytanii „Wojna domowa jest nieunikniona”",
            options: ["Odwrócenie ciężaru dowodu", "Prognoza podana jako pewność", "Cytat skrócony lub przekręcony", "Prawdziwe nagranie, fałszywy kontekst"], correct: [1],
            explain: "Słowo „nieunikniona” zamienia możliwość w konieczność." },
          { id: "z2", en: {"sub": "Facebook post · 8.12.2024", "text": "“At the end of the convention in Gliwice, Trzaskowski shouted »we will win« and turned to… empty chairs”", "explain": "According to Demagog, members of the support committee had been asked onto the stage. The footage is real, the context is false.", "options": ["Reversing the burden of proof", "Forecast presented as certainty", "Shortened or distorted quote", "Real footage, false context"]}, sub: "Wpis na Facebooku · 8.12.2024", text: "„Trzaskowski na zakończenie konwencji w Gliwicach krzyknął »zwyciężymy«, odwrócił się do… pustych krzeseł”",
            options: ["Odwrócenie ciężaru dowodu", "Prognoza podana jako pewność", "Cytat skrócony lub przekręcony", "Prawdziwe nagranie, fałszywy kontekst"], correct: [3],
            explain: "Według Demagogu osoby z komitetu poparcia zostały poproszone na scenę. Kadry są prawdziwe, kontekst fałszywy." },
          { id: "z3", en: {"sub": "CDC website, USA · 19.11.2025", "text": "The statement “vaccines do not cause autism” is not evidence-based, because studies have not ruled out that possibility", "explain": "The lack of exclusion is presented as proof that the risk exists.", "options": ["Reversing the burden of proof", "Forecast presented as certainty", "Shortened or distorted quote", "Real footage, false context"]}, sub: "Strona CDC, USA · 19.11.2025", text: "Zdanie „szczepionki nie powodują autyzmu” nie jest oparte na dowodach, bo badania nie wykluczyły takiej możliwości",
            options: ["Odwrócenie ciężaru dowodu", "Prognoza podana jako pewność", "Cytat skrócony lub przekręcony", "Prawdziwe nagranie, fałszywy kontekst"], correct: [0],
            explain: "Brak wykluczenia zostaje przedstawiony jako dowód, że ryzyko istnieje." },
          { id: "z4", en: {"sub": "Marcin Kierwiński, X · 28.05.2025", "text": "“»Onet will cease to exist« – Czarnek attacks journalists on Radio ZET”", "explain": "In an interview on Radio ZET, Czarnek said that Onet would cease to exist, adding that this was his belief. The post left out this reservation and presented the sentence as a verbatim quote. Demagog rated the post as manipulation.", "options": ["Reversing the burden of proof", "Forecast presented as certainty", "Shortened or distorted quote", "Real footage, false context"]}, sub: "Marcin Kierwiński, X · 28.05.2025", text: "„»Onet przestanie istnieć« – Czarnek atakuje dziennikarzy w Radiu ZET”",
            options: ["Odwrócenie ciężaru dowodu", "Prognoza podana jako pewność", "Cytat skrócony lub przekręcony", "Prawdziwe nagranie, fałszywy kontekst"], correct: [2],
            explain: "W wywiadzie w Radiu ZET Czarnek mówił, że Onet przestanie istnieć, zastrzegając, że to jego przekonanie. Wpis pominął to zastrzeżenie i podał zdanie jako dosłowny cytat. Demagog ocenił wpis jako manipulację." }
        ]
      },
      {
        id: "wykres", en: {"title": "Data that manipulate by themselves", "lead": "Look at the screen."}, title: "Dane, które same manipulują", mode: "po-kolei", image: "wykres.jpg",
        lead: "Spójrz na ekran.",
        questions: [
          { id: "w1", en: {"text": "Where are there more COVID‑19 cases?", "options": ["In Poland", "In Spain", "It cannot be assessed"], "explain": "Both charts use the same figures from 17 May 2020: Spain about 50,000 and Poland about 10,000. Chart A has two axes with scales that differ tenfold.", "alt": "Two charts of COVID-19 cases in Poland and Spain. Chart A has two vertical axes with different scales, so the line for Poland looks higher. Chart B has one shared axis."}, text: "Gdzie jest więcej przypadków COVID‑19?", image: "wykres-zagadka.jpg",
            alt: "Dwa wykresy przypadków COVID-19 w Polsce i Hiszpanii. Wykres A ma dwie osie pionowe o różnych skalach, przez co linia Polski wygląda wyżej. Wykres B ma jedną wspólną oś.",
            options: ["W Polsce", "W Hiszpanii", "Nie da się tego ocenić"], correct: [1],
            explain: "Oba wykresy mają te same liczby z 17 maja 2020. Hiszpania około 50 tys., Polska około 10 tys. Wykres A ma dwie osie o skalach różnych dziesięciokrotnie." }
        ]
      },
      {
        id: "panstwa", en: {"title": "Which country is it?", "lead": "Cuba, China, Brazil or Poland?"}, reveal: true, title: "Które to państwo?", mode: "po-kolei", image: "panstwa.jpg",
        lead: "Kuba, Chiny, Brazylia czy Polska?",
        questions: [
          { id: "s1", en: {"sub": "Websites blocked with a secret list", "text": "A security service files a request and operators block a dozen websites. The list of blocks is secret.", "options": ["Poland", "Cuba", "Brazil", "China"], "explain": "Poland, 2022, requests from the Internal Security Agency (ABW)."}, sub: "Blokada stron z niejawną listą", text: "Służba składa wniosek, a operatorzy blokują kilkanaście serwisów. Lista blokad jest niejawna.",
            options: ["Polska", "Kuba", "Brazylia", "Chiny"], correct: [0], explain: "Polska, 2022, wnioski ABW." },
          { id: "s2", en: {"sub": "Messaging apps switched off", "text": "A day after protests in many cities, WhatsApp, Telegram and Signal stop working.", "options": ["Poland", "Cuba", "Brazil", "China"], "explain": "Cuba, 12 July 2021."}, sub: "Komunikatory wyłączone", text: "Dzień po protestach w wielu miastach przestają działać WhatsApp, Telegram i Signal.",
            options: ["Polska", "Kuba", "Brazylia", "Chiny"], correct: [1], explain: "Kuba, 12 lipca 2021." },
          { id: "s3", en: {"sub": "Whole platform unavailable", "text": "X does not work in the whole country for more than five weeks.", "options": ["Poland", "Cuba", "Brazil", "China"], "explain": "Brazil, from 30 August to 8 October 2024."}, sub: "Cała platforma niedostępna", text: "Serwis X nie działa w całym kraju przez ponad pięć tygodni.",
            options: ["Polska", "Kuba", "Brazylia", "Chiny"], correct: [2], explain: "Brazylia, od 30 sierpnia do 8 października 2024." },
          { id: "s4", en: {"sub": "Mandatory labelling of AI content", "text": "Every piece of AI-generated content carries a visible label and a hidden one in its metadata.", "options": ["Poland", "Cuba", "Brazil", "China"], "explain": "China from 1 September 2025. In the EU a similar obligation for deepfakes applies from 2 August 2026."}, sub: "Obowiązkowe oznaczanie treści AI", text: "Każda treść wygenerowana przez AI ma oznaczenie widoczne i ukryte w metadanych.",
            options: ["Polska", "Kuba", "Brazylia", "Chiny"], correct: [3], explain: "Chiny od 1 września 2025. W UE podobny obowiązek dla deepfake’ów od 2 sierpnia 2026." }
        ]
      },
      {
        id: "granica", en: {"title": "Where is the line?", "lead": "Criminal penalty, another sanction or nothing?"}, reveal: true, title: "Gdzie jest granica?", mode: "po-kolei", image: "granica.jpg",
        lead: "Kara, inna sankcja czy nic?",
        questions: [
          { id: "g1", en: {"sub": "Speaker at a march · 2022", "text": "According to the court, he presented Jews as enemies of Poland “deserving death”", "options": ["Criminal Code penalty", "Another sanction", "Criticism only"], "explain": "Wojciech Olszański, final judgment: 1.5 years of restriction of liberty (Court of Appeal in Gdańsk, 2.09.2026)."}, sub: "Mówca na marszu · 2022", text: "Według sądu przedstawiał Żydów jako wrogów Polski „zasługujących na śmierć”",
            options: ["Kara z kodeksu karnego", "Inna sankcja", "Tylko krytyka"], correct: [0],
            explain: "Wojciech Olszański, prawomocnie 1,5 roku ograniczenia wolności (Sąd Apelacyjny w Gdańsku, 2.09.2026)." },
          { id: "g2", en: {"sub": "Same speaker, same march", "text": "Opposition to Ukrainian flags in public space, to the Ukrainian language and to immigrants' access to university", "options": ["Criminal Code penalty", "Another sanction", "Criticism only"], "explain": "According to the court, harsh but permissible criticism of facts."}, sub: "Ten sam mówca, ten sam marsz", text: "Sprzeciw wobec ukraińskich flag w przestrzeni publicznej, języka ukraińskiego i dostępu imigrantów do studiów",
            options: ["Kara z kodeksu karnego", "Inna sankcja", "Tylko krytyka"], correct: [2],
            explain: "Według sądu ostra, ale dopuszczalna krytyka faktów." },
          { id: "g3", en: {"sub": "MP at the Sejm rostrum · April 2026", "text": "“Israel is the new Third Reich. This is what the flag of Israel should look like”, holding a sheet with the Israeli flag and a swastika", "options": ["Criminal Code penalty", "Another sanction", "Criticism only"], "explain": "Konrad Berkowicz. The Speaker cut his salary by half for three months and notified the prosecutor. The proceedings are not finished."}, sub: "Poseł na mównicy Sejmu · kwiecień 2026", text: "„Izrael to nowa Trzecia Rzesza. Tak właśnie powinna wyglądać flaga Izraela”, w ręku kartka z flagą Izraela ze swastyką",
            options: ["Kara z kodeksu karnego", "Inna sankcja", "Tylko krytyka"], correct: [1],
            explain: "Konrad Berkowicz. Marszałek obniżył mu uposażenie o połowę na trzy miesiące i zawiadomił prokuraturę. Postępowanie nie jest zakończone." },
          { id: "g4", en: {"sub": "Tennis champion · 2019", "text": "Transgender women competing in women's sport is “insane and cheating”", "options": ["Criminal Code penalty", "Another sanction", "Criticism only"], "explain": "Martina Navratilova. No legal sanction. The organisation Athlete Ally ended its cooperation with her. In 2026 the IOC adopted rules close to her position."}, sub: "Mistrzyni tenisa · 2019", text: "Start kobiet transpłciowych w sporcie kobiet to „szaleństwo i oszustwo”",
            options: ["Kara z kodeksu karnego", "Inna sankcja", "Tylko krytyka"], correct: [2],
            explain: "Martina Navratilova. Bez sankcji prawnej. Organizacja Athlete Ally zakończyła z nią współpracę. W 2026 MKOl przyjął zasady bliskie jej postulatowi.", noSplit: ["plec"] },
          { id: "g5", en: {"sub": "Secondary school · 2023", "text": "Teachers do not address a transgender student by the name she uses", "options": ["Criminal Code penalty", "Another sanction", "Criticism only"], "explain": "Court of Appeal in Rzeszów, 18.12.2025: infringement of personal rights and an apology."}, sub: "Liceum · 2023", text: "Nauczyciele nie zwracają się do transpłciowej uczennicy imieniem, którego używa",
            options: ["Kara z kodeksu karnego", "Inna sankcja", "Tylko krytyka"], correct: [1],
            explain: "Sąd Apelacyjny w Rzeszowie, 18.12.2025, naruszenie dóbr osobistych i przeprosiny.", noSplit: ["plec"] },
          { id: "g6", en: {"text": "Which characteristics does Article 257 of the Polish Criminal Code protect today? Select all.", "options": ["Nationality", "Ethnic origin", "Race", "Religion", "Lack of religion", "Gender", "Sexual orientation", "Age", "Disability"], "explain": "In March 2025 the Sejm added gender, sexual orientation, age and disability, but on 30.09.2025 the Constitutional Tribunal found this unconstitutional and the act did not enter into force."}, multi: true, text: "Które cechy chroni dziś art. 257 kk? Zaznacz wszystkie.",
            options: ["Narodowość", "Pochodzenie etniczne", "Rasa", "Wyznanie", "Bezwyznaniowość", "Płeć", "Orientacja seksualna", "Wiek", "Niepełnosprawność"],
            correct: [0, 1, 2, 3, 4],
            explain: "Sejm dopisał płeć, orientację seksualną, wiek i niepełnosprawność w marcu 2025, ale TK 30.09.2025 uznał to za niezgodne z Konstytucją, a ustawa nie weszła w życie." }
        ]
      }
    ]
  }
};

/* Ten sam wykład dla grup angielskojęzycznych (LEB, FOL): osobny kod sesji, język angielski. */
window.WYKLADY.wolnosc_slowa_en = Object.assign({}, window.WYKLADY.wolnosc_slowa, {
  title: "Freedom of speech and computational propaganda (EN)",
  code: "SPEECH",
  lang: "en"
});
