/* Pytania do wykładów. Każdy wykład to osobny wpis w WYKLADY.
   Blok w trybie "razem" otwiera wszystkie pytania naraz (ankieta),
   blok w trybie "po-kolei" pokazuje pytania jedno po drugim.
   correct to numery poprawnych odpowiedzi liczone od zera, pusta lista oznacza pytanie bez poprawnej odpowiedzi.
   noSplit przy pytaniu wyłącza wybrane podziały na grupy (np. ["plec"]).
   reveal: true przy bloku pokazuje studentom poprawną odpowiedź i wyjaśnienie razem z wynikami.
   Blok w trybie "dopasuj" pokazuje wszystkie pytania naraz jako pary do połączenia, a order to kolejność odpowiedzi na górze ekranu.
   intro przy bloku dodaje przed grą ekran wstępu z tym tekstem.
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
      /* plOnly: tylko w wykładach polskich; w angielskich (lang "en") grupy są za małe na podział według płci */
      { id: "plec", plOnly: true, en: {"label": "Gender", "text": "Gender", "options": ["Woman", "Man", "Other"], "groups": ["Women", "Men", "Other answer"]}, label: "Płeć", text: "Płeć", options: ["Kobieta", "Mężczyzna", "Inna"], groups: ["Kobiety", "Mężczyźni", "Inna odpowiedź"] },
      { id: "zwierze", en: {"label": "Dogs or cats", "text": "Dogs or cats?", "options": ["I prefer dogs", "I prefer cats", "I don't know"], "groups": ["Dog people", "Cat people", "Undecided"]}, label: "Psy czy koty", text: "Psy czy koty?", options: ["Wolę psy", "Wolę koty", "Nie wiem"], groups: ["Wolą psy", "Wolą koty", "Nie wiedzą"] }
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
        id: "zagrywki", en: {"title": "Name the trick", "lead": "Four posts. For each post, choose one trick."}, reveal: true, title: "Nazwij zagrywkę", mode: "razem", image: "zagrywki.jpg",
        lead: "Cztery wpisy. Przy każdym wybierz jedną zagrywkę.",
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
        id: "wykres", en: {"title": "Data that manipulate by themselves", "lead": "A chart drawn the way Fakty TVN showed COVID-19 data in May 2020."}, title: "Dane, które same manipulują", mode: "po-kolei", image: "wykres.jpg",
        lead: "Wykres narysowany tak, jak Fakty TVN pokazały dane o COVID-19 w maju 2020.",
        questions: [
          { id: "w1", en: {"text": "In May 2020 Fakty TVN showed a chart of active COVID-19 cases in which Poland was plotted on a separate axis. The chart below uses the same method with the figures from 17 May 2020. Where are there more active cases?", "options": ["In Poland", "In Spain", "It cannot be assessed"], "explain": "The chart has two axes whose scales differ tenfold. On 17 May 2020 Spain had about 50,000 active cases and Poland about 10,000. According to Demagog, the Fakty TVN chart had two such axes, so Poland looked like the country with the most cases.", "alt": "Bar chart with two vertical axes. Spain, about 50,000 cases, is plotted on the left axis up to 120,000. Poland, about 10,000 cases, is plotted on the right axis up to 12,000, so the bar for Poland is taller.", "image": "wykres-tvn-en.jpg"}, text: "Fakty TVN pokazały w maju 2020 wykres aktywnych przypadków COVID-19, na którym Polska miała osobną oś. Wykres poniżej pokazuje dane w ten sam sposób, na liczbach z 17 maja 2020. Gdzie jest więcej aktywnych przypadków?", image: "wykres-tvn-pl.jpg",
            alt: "Wykres słupkowy z dwiema osiami pionowymi. Hiszpania, około 50 tysięcy przypadków, stoi na lewej osi do 120 tysięcy. Polska, około 10 tysięcy przypadków, stoi na prawej osi do 12 tysięcy, więc słupek Polski jest wyższy.",
            options: ["W Polsce", "W Hiszpanii", "Nie da się tego ocenić"], correct: [1],
            explain: "Wykres ma dwie osie o skalach różnych dziesięciokrotnie. 17 maja 2020 Hiszpania miała około 50 tys. aktywnych przypadków, a Polska około 10 tys. Według Demagogu wykres w Faktach TVN miał dwie takie osie, więc Polska wyglądała na państwo z największą liczbą przypadków." }        ]
      },
      {
        id: "panstwa", en: {"title": "Which country is it?", "lead": "Match each event with a country.", "intro": "In a moment you will see four countries, Cuba, China, Brazil and Poland, and four events that really happened. Each event belongs to one country. Your task is to match them in pairs."}, reveal: true, title: "Które to państwo?", mode: "dopasuj", order: [1, 3, 2, 0], image: "panstwa.jpg",
        intro: "Za chwilę zobaczysz cztery państwa, Kubę, Chiny, Brazylię i Polskę, oraz cztery wydarzenia, które naprawdę się zdarzyły. Każde wydarzenie pasuje do jednego państwa. Twoim zadaniem jest połączyć je w pary.",
        lead: "Połącz każde wydarzenie z państwem.",
        questions: [
          { id: "s1", en: {"sub": "Websites blocked with a secret list", "text": "The internal security service, with a prosecutor's consent, files requests to block a dozen websites, and operators block them. The list of blocks is secret.", "options": ["Poland", "Cuba", "Brazil", "China"], "explain": "Poland, 2022, requests from the Internal Security Agency (ABW)."}, sub: "Blokada stron z niejawną listą", text: "Służba odpowiedzialna za bezpieczeństwo wewnętrzne, za zgodą prokuratora, składa wnioski o zablokowanie kilkunastu serwisów, a operatorzy je blokują. Lista blokad jest niejawna.",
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
        id: "granica", en: {"title": "Where is the line?", "lead": "Five situations. Criminal penalty, another sanction or nothing?"}, reveal: true, title: "Gdzie jest granica?", mode: "razem", image: "granica.jpg",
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
            explain: "Sąd Apelacyjny w Rzeszowie, 18.12.2025, naruszenie dóbr osobistych i przeprosiny.", noSplit: ["plec"] }

        ]
      },
      {
        id: "art257", en: {"title": "Who does Article 257 protect?", "lead": "Insulting a group because of a characteristic."}, reveal: true, title: "Kogo chroni art. 257 kk?", mode: "po-kolei", image: "granica.jpg",
        lead: "Znieważenie grupy z powodu cechy.",
        questions: [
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

/* Prawo autorskie i AI. Osiem pytań z quizu PA do Moodle w kolejności slajdów wykładu FOL, każde przed slajdem z odpowiedzią. */
window.WYKLADY.prawo_autorskie = {
  title: "Prawo autorskie i AI",
  subtitle: "Prawo · wykład",
  code: "AUTOR",
  en: { title: "Copyright and AI", subtitle: "Law · lecture" },
  image: "cover.jpg",
  profile: window.WYKLADY.wolnosc_slowa.profile,
  blocks: [
    {
      id: "pa", en: {"title": "Copyright and AI", "lead": "A question before the slide with the answer. Choose one answer."}, reveal: true, title: "Prawo autorskie i AI", mode: "po-kolei", image: "cover.jpg",
      /* pytania 2, 3 i 4 są w prezentacji „FOL. Intellectual property” na kolejnych slajdach (app-q2, app-q3, app-q4), więc otwierają się naraz */
      razem: [["pa1", "pa2", "pa5"]],
      lead: "Pytanie przed slajdem z odpowiedzią. Wybierz jedną odpowiedź.",
      questions: [
          { id: "pa4", en: {"text": "A graphic designer typed one short prompt into an image generator and published the first result without any changes. Is he the author of this image?", "options": ["Yes, because the image would not exist without his prompt.", "Usually not, because a prompt alone is an idea, and the tool decided how the image looks.", "Yes, because the generator's terms assign the rights in the output to him."], "explain": "Copyright protects the way an idea is expressed, not the idea itself. The more decisions about the result a human makes, such as further prompts, settings, choosing a version and their own edits, the more likely the result is a work."}, text: "Grafik wpisał do generatora obrazów jedno krótkie polecenie i opublikował pierwszy wynik bez żadnych zmian. Czy jest twórcą tego obrazu?",
            options: ["Tak, bo bez jego polecenia obraz by nie powstał.", "Zwykle nie, bo samo polecenie to pomysł, a o wyglądzie obrazu zdecydowało narzędzie.", "Tak, bo regulamin generatora przenosi na niego prawa do wyniku."], correct: [1],
            explain: "Prawo autorskie chroni sposób wyrażenia, a nie pomysł. Im więcej decyzji o wyniku podejmuje człowiek, czyli kolejne polecenia, ustawienia, wybór wersji i własne poprawki, tym większa szansa, że wynik jest utworem." },
          { id: "pa1", en: {"text": "An analyst employed by an audit firm under an employment contract prepared a report for a client as part of her job duties, and the employer accepted it. She decided the structure of the report, chose the data and wrote the conclusions herself. Who holds the economic rights in these parts of the report?", "options": ["The analyst, because she wrote the report.", "The client, because it ordered the report and paid for it.", "The employer, because the report was created in the course of her duties under the employment relationship."], "explain": "The author is the human who created the work. When an employee creates a work as part of duties under an employment relationship, the employer acquires the economic rights on accepting the work, within the purpose of the employment contract, and the employee remains the author."}, text: "Analityczka zatrudniona na umowie o pracę w firmie audytorskiej przygotowała dla klienta raport w ramach swoich obowiązków służbowych, a pracodawca go przyjął. Sama ustaliła strukturę raportu, wybrała dane i napisała wnioski. Kto ma autorskie prawa majątkowe do tych części raportu?",
            options: ["Analityczka, bo to ona napisała raport.", "Klient, bo to on zamówił raport i za niego zapłacił.", "Pracodawca, bo raport powstał w wyniku wykonywania obowiązków ze stosunku pracy."], correct: [2],
            explain: "Twórcą jest człowiek, który stworzył utwór. Gdy pracownik tworzy utwór w ramach obowiązków ze stosunku pracy, autorskie prawa majątkowe nabywa pracodawca z chwilą przyjęcia utworu, w granicach celu umowy o pracę, a pracownik pozostaje twórcą." },
          { id: "pa2", en: {"text": "An analyst employed under an employment contract wrote a report for a client as part of her job duties. Her employer acquired the economic rights in the report. Who is the author of the report?", "options": ["The analyst, because the author is the human who created the work.", "The employer, because it acquired the economic rights.", "The client, because the report was written for it."], "explain": "Only a human who created the work can be its author. Economic rights can pass to another person, for example the employer, but authorship does not pass with them."}, text: "Analityczka zatrudniona na umowie o pracę napisała w ramach obowiązków służbowych raport dla klienta. Autorskie prawa majątkowe do raportu nabył jej pracodawca. Kto jest twórcą raportu?",
            options: ["Analityczka, bo twórcą jest człowiek, który stworzył utwór.", "Pracodawca, bo nabył autorskie prawa majątkowe.", "Klient, bo raport powstał dla niego."], correct: [0],
            explain: "Twórcą może być tylko człowiek, który stworzył utwór. Prawa majątkowe mogą przejść na inną osobę, na przykład na pracodawcę, ale autorstwo przy tym nie przechodzi." },
          { id: "pa5", en: {"text": "A firm commissioned a graphic designer who is not its employee to design the cover of a report and paid his invoice. The parties signed nothing else. Who holds the economic rights in the cover?", "options": ["The firm, because it paid the invoice.", "The designer, because a transfer of economic rights requires a contract in writing.", "The firm, because the cover was made to its order."], "explain": "An employer acquires economic rights in an employee's works by law. When the work is commissioned from someone who is not an employee, the rights pass only under a transfer contract made in writing."}, text: "Firma zleciła grafikowi, który nie jest jej pracownikiem, zaprojektowanie okładki raportu i zapłaciła jego fakturę. Strony nic więcej nie podpisały. Kto ma autorskie prawa majątkowe do okładki?",
            options: ["Firma, bo zapłaciła fakturę.", "Grafik, bo przeniesienie autorskich praw majątkowych wymaga umowy na piśmie.", "Firma, bo okładka powstała na jej zamówienie."], correct: [1],
            explain: "Pracodawca nabywa prawa majątkowe do utworów pracownika z mocy prawa. Przy zleceniu dla osoby, która nie jest pracownikiem, prawa przechodzą tylko na podstawie umowy o przeniesienie zawartej na piśmie." },
          { id: "pa6", en: {"text": "In a signed contract, an audit firm transferred to a client the economic rights in a report for printing. The client now wants to publish the report online. Does the contract cover online publication?", "options": ["Yes, because a transfer of rights covers every way of using the work.", "Yes, because the client paid for the report.", "No, because the contract covers only the fields of exploitation listed in it."], "explain": "A contract transferring economic rights covers only the fields of exploitation, that is the ways of using the work, expressly listed in it. If the client wants to publish the work online, this use must be written into the contract."}, text: "Firma audytorska w podpisanej umowie przeniosła na klienta autorskie prawa majątkowe do raportu w zakresie druku. Klient chce teraz opublikować raport w internecie. Czy umowa obejmuje publikację w internecie?",
            options: ["Tak, bo przeniesienie praw obejmuje wszystkie sposoby korzystania z utworu.", "Tak, bo klient zapłacił za raport.", "Nie, bo umowa obejmuje tylko pola eksploatacji w niej wymienione."], correct: [2],
            explain: "Umowa o przeniesienie autorskich praw majątkowych obejmuje tylko pola eksploatacji wyraźnie w niej wymienione. Jeśli klient chce publikować utwór w internecie, ten sposób korzystania musi być wpisany do umowy." },
          { id: "pa3", en: {"text": "An analyst asks a chatbot for three charts and pastes them into the report without any changes. The chatbot's terms say that the company providing it assigns to the user all its rights in the output, if any. What is the status of these charts under copyright law?", "options": ["They may not be a work at all, because the creative choices in them were made by the tool, not by a human.", "They are a work, and the user holds the rights, because the terms assigned them to the user.", "They are a work, and the company providing the chatbot holds the rights."], "explain": "Only a human can be an author. An output in which the tool made the creative choices may not be a work. The words “if any” in the terms mean that the terms guarantee nothing."}, text: "Analityczka prosi chatbota o trzy wykresy i wkleja je do raportu bez żadnych zmian. Regulamin chatbota mówi, że firma, która go udostępnia, przenosi na użytkownika wszystkie swoje prawa do wyniku, jeśli jakiekolwiek istnieją. Jaki jest status tych wykresów w prawie autorskim?",
            options: ["Mogą w ogóle nie być utworem, bo twórcze decyzje w nich podjęło narzędzie, a nie człowiek.", "Są utworem, a prawa do niego ma użytkownik, bo przeniósł je na niego regulamin.", "Są utworem, a prawa do niego ma firma, która udostępnia chatbota."], correct: [0],
            explain: "Twórcą może być tylko człowiek. Wynik, w którym twórcze decyzje podjęło narzędzie, może nie być utworem. Formuła „jeśli jakiekolwiek istnieją” w regulaminie oznacza, że regulamin niczego nie gwarantuje." },
          { id: "pa7", en: {"text": "In a signed contract, a firm promised a client the transfer of full economic rights in the whole report. Part of the report consists of charts generated by a chatbot and pasted without changes. What risk does the firm face?", "options": ["The client may hold the firm liable for not performing the contract, because there may be no rights in the AI charts to transfer.", "None, because the chatbot's terms transferred the rights in the charts to the firm.", "None, because the signed contract itself creates copyright in the whole report."], "explain": "A contract can transfer only rights that exist. If part of the work for a client was produced by AI alone, it is worth telling the client and stating in the contract which parts the transfer of rights covers."}, text: "Firma obiecała klientowi w podpisanej umowie przeniesienie pełnych autorskich praw majątkowych do całego raportu. Część raportu to wykresy wygenerowane przez chatbota i wklejone bez zmian. Jakie ryzyko powstaje po stronie firmy?",
            options: ["Klient może dochodzić odpowiedzialności za niewykonanie umowy, bo do wykresów z AI może nie być żadnych praw do przeniesienia.", "Żadne, bo regulamin chatbota przeniósł na firmę prawa do wykresów.", "Żadne, bo podpisana umowa sama tworzy prawa autorskie do całego raportu."], correct: [0],
            explain: "Umowa może przenieść tylko te prawa, które istnieją. Jeśli część pracy dla klienta powstała wyłącznie przez AI, warto powiedzieć o tym klientowi i zapisać w umowie, których części dotyczy przeniesienie praw." },
          { id: "pa8", en: {"text": "An analyst pastes a client's confidential files into the free version of a chatbot and does not change the settings. The chatbot's terms allow users' content to be used to train models unless the user opts out. What risk arises?", "options": ["The client loses the copyright in its files.", "The company providing the chatbot becomes a co-author of the report.", "The files may be used to train the model, which risks breaching confidentiality towards the client."], "explain": "The main risk when uploading client documents to a free tool concerns confidentiality, not copyright. Before uploading a file, check whether it is confidential, who holds the rights in it and what the tool will do with it."}, text: "Analityczka wkleja poufne pliki klienta do darmowej wersji chatbota i nie zmienia ustawień. Regulamin chatbota pozwala używać treści użytkowników do trenowania modeli, chyba że użytkownik to wyłączy. Jakie ryzyko powstaje?",
            options: ["Klient traci autorskie prawa do swoich plików.", "Firma, która udostępnia chatbota, staje się współtwórcą raportu.", "Pliki mogą posłużyć do trenowania modelu, co grozi naruszeniem poufności wobec klienta."], correct: [2],
            explain: "Ryzyko przy wgrywaniu dokumentów klienta do darmowego narzędzia dotyczy przede wszystkim poufności, a nie praw autorskich. Przed wgraniem pliku warto sprawdzić, czy jest poufny, czyje są do niego prawa i co narzędzie zrobi z plikiem." }
      ]
    },
    {
      id: "pa_razem", en: {"title": "Copyright and AI. All questions", "lead": "Seven questions open at once. Choose one answer in each."}, reveal: true, title: "Prawo autorskie i AI. Wszystkie pytania", mode: "razem", image: "cover.jpg",
      /* te same osiem pytań co w bloku pa, z nowymi id, otwarte naraz na zakończenie części 7.1 (Prawo), wyniki zbiorcze po całej grze */
      lead: "Siedem pytań otwartych naraz. W każdym wybierz jedną odpowiedź.",
      questions: [
          { id: "pr1", en: {"text":"A graphic designer typed one short prompt into an image generator and published the first result without any changes. Is he the author of this image?","options":["Yes, because the image would not exist without his prompt, and he chose the subject and decided to publish it.","Usually not, because a prompt alone is an idea, and the tool decided how the image looks.","Yes, because the generator's terms assign the rights in the output to him."],"explain":"Copyright protects the way an idea is expressed, not the idea itself. The more decisions about the result a human makes, such as further prompts, settings, choosing a version and their own edits, the more likely the result is a work."},
            text: "Grafik wpisał do generatora obrazów jedno krótkie polecenie i opublikował pierwszy wynik bez żadnych zmian. Czy jest twórcą tego obrazu?",
            options: ["Tak, bo bez jego polecenia obraz by nie powstał, a to on wybrał temat i zdecydował o publikacji.","Zwykle nie, bo samo polecenie to pomysł, a o wyglądzie obrazu zdecydowało narzędzie.","Tak, bo regulamin generatora przenosi na niego prawa do wyniku."],
            correct: [1],
            explain: "Prawo autorskie chroni sposób wyrażenia, a nie pomysł. Im więcej decyzji o wyniku podejmuje człowiek, czyli kolejne polecenia, ustawienia, wybór wersji i własne poprawki, tym większa szansa, że wynik jest utworem." },
          { id: "pr2", en: {"text":"An analyst employed by an audit firm under an employment contract prepared a report for a client as part of her job duties, and the employer accepted it. She decided the structure of the report, chose the data and wrote the conclusions herself. Who holds the economic rights in these parts of the report?","options":["The analyst, because she wrote the report.","The client, because it ordered the report from the audit firm and paid for it under the contract.","The employer, because the report was created in the course of her duties under the employment relationship."],"explain":"The author is the human who created the work. When an employee creates a work as part of duties under an employment relationship, the employer acquires the economic rights on accepting the work, within the purpose of the employment contract, and the employee remains the author."},
            text: "Analityczka zatrudniona na umowie o pracę w firmie audytorskiej przygotowała dla klienta raport w ramach swoich obowiązków służbowych, a pracodawca go przyjął. Sama ustaliła strukturę raportu, wybrała dane i napisała wnioski. Kto ma autorskie prawa majątkowe do tych części raportu?",
            options: ["Analityczka, bo to ona napisała raport.","Klient, bo to on zamówił raport u firmy audytorskiej i zapłacił za niego zgodnie z umową.","Pracodawca, bo raport powstał w wyniku wykonywania obowiązków ze stosunku pracy."],
            correct: [2],
            explain: "Twórcą jest człowiek, który stworzył utwór. Gdy pracownik tworzy utwór w ramach obowiązków ze stosunku pracy, autorskie prawa majątkowe nabywa pracodawca z chwilą przyjęcia utworu, w granicach celu umowy o pracę, a pracownik pozostaje twórcą." },
          { id: "pr4", en: {"text":"A firm commissioned a graphic designer who is not its employee to design the cover of a report and paid his invoice. The parties signed nothing else. Who holds the economic rights in the cover?","options":["The firm, because it paid the invoice, and paying for a completed order means taking over the rights in the design.","The designer, because a transfer of economic rights requires a contract in writing.","The firm, because the cover was made to its order."],"explain":"An employer acquires economic rights in an employee's works by law. When the work is commissioned from someone who is not an employee, the rights pass only under a transfer contract made in writing."},
            text: "Firma zleciła grafikowi, który nie jest jej pracownikiem, zaprojektowanie okładki raportu i zapłaciła jego fakturę. Strony nic więcej nie podpisały. Kto ma autorskie prawa majątkowe do okładki?",
            options: ["Firma, bo zapłaciła fakturę, a zapłata za wykonane zamówienie oznacza przejęcie praw do projektu.","Grafik, bo przeniesienie autorskich praw majątkowych wymaga umowy na piśmie.","Firma, bo okładka powstała na jej zamówienie."],
            correct: [1],
            explain: "Pracodawca nabywa prawa majątkowe do utworów pracownika z mocy prawa. Przy zleceniu dla osoby, która nie jest pracownikiem, prawa przechodzą tylko na podstawie umowy o przeniesienie zawartej na piśmie." },
          { id: "pr5", en: {"text":"In a signed contract, an audit firm transferred to a client the economic rights in a report for printing. The client now wants to publish the report online. Does the contract cover online publication?","options":["Yes, because a transfer of rights covers every way of using the work, including those not listed in the contract.","Yes, because the client paid for the report.","No, because the contract covers only the fields of exploitation listed in it."],"explain":"A contract transferring economic rights covers only the fields of exploitation, that is the ways of using the work, expressly listed in it. If the client wants to publish the work online, this use must be written into the contract."},
            text: "Firma audytorska w podpisanej umowie przeniosła na klienta autorskie prawa majątkowe do raportu w zakresie druku. Klient chce teraz opublikować raport w internecie. Czy umowa obejmuje publikację w internecie?",
            options: ["Tak, bo przeniesienie praw obejmuje wszystkie sposoby korzystania z utworu, także te niewymienione w umowie.","Tak, bo klient zapłacił za raport.","Nie, bo umowa obejmuje tylko pola eksploatacji w niej wymienione."],
            correct: [2],
            explain: "Umowa o przeniesienie autorskich praw majątkowych obejmuje tylko pola eksploatacji wyraźnie w niej wymienione. Jeśli klient chce publikować utwór w internecie, ten sposób korzystania musi być wpisany do umowy." },
          { id: "pr6", en: {"text":"An analyst asks a chatbot for three charts and pastes them into the report without any changes. The chatbot's terms say that the company providing it assigns to the user all its rights in the output, if any. What is the status of these charts under copyright law?","options":["They may not be a work at all, because the creative choices in them were made by the tool, not by a human.","They are a work, and the user holds the rights, because the chatbot's terms assigned all rights in the output to the user.","They are a work, and the company providing the chatbot holds the rights."],"explain":"Only a human can be an author. An output in which the tool made the creative choices may not be a work. The words “if any” in the terms mean that the terms guarantee nothing."},
            text: "Analityczka prosi chatbota o trzy wykresy i wkleja je do raportu bez żadnych zmian. Regulamin chatbota mówi, że firma, która go udostępnia, przenosi na użytkownika wszystkie swoje prawa do wyniku, jeśli jakiekolwiek istnieją. Jaki jest status tych wykresów w prawie autorskim?",
            options: ["Mogą w ogóle nie być utworem, bo twórcze decyzje w nich podjęło narzędzie, a nie człowiek.","Są utworem, a prawa do niego ma użytkownik, bo regulamin chatbota przeniósł na niego wszystkie prawa do wyniku.","Są utworem, a prawa do niego ma firma, która udostępnia chatbota."],
            correct: [0],
            explain: "Twórcą może być tylko człowiek. Wynik, w którym twórcze decyzje podjęło narzędzie, może nie być utworem. Formuła „jeśli jakiekolwiek istnieją” w regulaminie oznacza, że regulamin niczego nie gwarantuje." },
          { id: "pr7", en: {"text":"In a signed contract, a firm promised a client the transfer of full economic rights in the whole report. Part of the report consists of charts generated by a chatbot and pasted without changes. What risk does the firm face?","options":["The client may hold the firm liable for not performing the contract, because there may be no rights in the AI charts to transfer.","None, because the chatbot's terms transferred the rights in the charts to the firm.","None, because the signed contract itself creates copyright in the whole report."],"explain":"A contract can transfer only rights that exist. If part of the work for a client was produced by AI alone, it is worth telling the client and stating in the contract which parts the transfer of rights covers."},
            text: "Firma obiecała klientowi w podpisanej umowie przeniesienie pełnych autorskich praw majątkowych do całego raportu. Część raportu to wykresy wygenerowane przez chatbota i wklejone bez zmian. Jakie ryzyko powstaje po stronie firmy?",
            options: ["Klient może dochodzić odpowiedzialności za niewykonanie umowy, bo do wykresów z AI może nie być żadnych praw do przeniesienia.","Żadne, bo regulamin chatbota przeniósł na firmę prawa do wykresów.","Żadne, bo podpisana umowa sama tworzy prawa autorskie do całego raportu."],
            correct: [0],
            explain: "Umowa może przenieść tylko te prawa, które istnieją. Jeśli część pracy dla klienta powstała wyłącznie przez AI, warto powiedzieć o tym klientowi i zapisać w umowie, których części dotyczy przeniesienie praw." },
          { id: "pr8", en: {"text":"An analyst pastes a client's confidential files into the free version of a chatbot and does not change the settings. The chatbot's terms allow users' content to be used to train models unless the user opts out. What risk arises?","options":["The client loses the copyright in its files, because they were handed over to the tool provider without any reservation.","The company providing the chatbot becomes a co-author of the report.","The files may be used to train the model, which risks breaching confidentiality towards the client."],"explain":"The main risk when uploading client documents to a free tool concerns confidentiality, not copyright. Before uploading a file, check whether it is confidential, who holds the rights in it and what the tool will do with it."},
            text: "Analityczka wkleja poufne pliki klienta do darmowej wersji chatbota i nie zmienia ustawień. Regulamin chatbota pozwala używać treści użytkowników do trenowania modeli, chyba że użytkownik to wyłączy. Jakie ryzyko powstaje?",
            options: ["Klient traci autorskie prawa do swoich plików, bo przekazał je dostawcy narzędzia bez żadnych zastrzeżeń.","Firma, która udostępnia chatbota, staje się współtwórcą raportu.","Pliki mogą posłużyć do trenowania modelu, co grozi naruszeniem poufności wobec klienta."],
            correct: [2],
            explain: "Ryzyko przy wgrywaniu dokumentów klienta do darmowego narzędzia dotyczy przede wszystkim poufności, a nie praw autorskich. Przed wgraniem pliku warto sprawdzić, czy jest poufny, czyje są do niego prawa i co narzędzie zrobi z plikiem." }
      ]
    },
    {
      id: "umowa", en: {"title": "A video contract for a café", "lead": "A draft contract from the Café. At most 6 changes and 4 flags. The contract can be sent only once."}, title: "Umowa na filmy dla kawiarni", mode: "umowa", image: "cover.jpg",
      lead: "Projekt umowy od Kawiarni. Najwyżej 6 zmian i 4 flagi. Umowę wysyła się raz.",
      questions: []
    }
  ]
};
window.WYKLADY.prawo_autorskie_en = Object.assign({}, window.WYKLADY.prawo_autorskie, {
  title: "Copyright and AI (EN)",
  code: "COPY",
  lang: "en"
});

/* Własność przemysłowa. Sześć pytań salowych z quizu WP w kolejności slajdów prezentacji „Wykład. Własność przemysłowa”. */
window.WYKLADY.wlasnosc_przemyslowa = {
  title: "Własność przemysłowa",
  subtitle: "Prawo · wykład",
  code: "PATENT",
  en: { title: "Industrial property", subtitle: "Law · lecture" },
  image: "cover.jpg",
  profile: window.WYKLADY.wolnosc_slowa.profile,
  blocks: [
    {
      id: "wp", en: {"title": "Patent, design or trade mark?", "lead": "A question before the slide with the answer. Choose one answer."}, reveal: true, title: "Patent, wzór czy znak?", mode: "po-kolei", image: "cover.jpg",
      lead: "Pytanie przed slajdem z odpowiedzią. Wybierz jedną odpowiedź.",
      questions: [
          { id: "wp1", en: {"text": "A company has designed a new router casing. The casing is new and has individual character, but customers do not yet associate it with this company, and its shape does not affect how the device works. Which right can protect the appearance of this casing?", "options": ["A patent for an invention.", "A right in a registered industrial design.", "A trade mark right."], "explain": "An industrial design protects the new appearance of a product with individual character. A patent protects a technical solution, and the shape of the casing does not affect how the device works. A trade mark requires distinctiveness, and customers do not associate the casing with the company."}, text: "Spółka zaprojektowała nową obudowę routera. Obudowa jest nowa i ma indywidualny charakter, ale klienci jeszcze nie kojarzą jej z tą spółką, a jej kształt nie wpływa na działanie urządzenia. Które prawo może chronić wygląd tej obudowy?",
            options: ["Patent na wynalazek.", "Prawo z rejestracji wzoru przemysłowego.", "Prawo ochronne na znak towarowy."], correct: [1],
            explain: "Wzór przemysłowy chroni nowy wygląd wytworu o indywidualnym charakterze. Patent chroni rozwiązanie techniczne, a kształt obudowy nie wpływa na działanie. Znak towarowy wymaga zdolności odróżniającej, a klienci nie kojarzą obudowy ze spółką." },
          { id: "wp2", en: {"text": "A company holds a patent whose claims describe a sports band that measures the pulse and calculates the score itself. A competitor sells a band that only measures the pulse and sends raw data to a phone, where an app calculates the score. What decides whether the competitor infringes the patent?", "options": ["A comparison of the competitor's band with the features described in the patent claims.", "Whether customers associate the competitor's band with the company that holds the patent.", "Whether the look of the competitor's band produces a different overall impression from the look of the company's band."], "explain": "The scope of a patent is set by its claims, so infringement is decided by comparing the product with the features in the claims. Association by customers is a trade mark test, and overall impression is an industrial design test."}, text: "Spółka ma patent, w którego zastrzeżeniach opisano opaskę sportową, która mierzy puls i sama oblicza wynik. Konkurent sprzedaje opaskę, która tylko mierzy puls i wysyła surowe dane do telefonu, a wynik oblicza aplikacja w telefonie. Co rozstrzyga, czy konkurent narusza patent?",
            options: ["Porównanie opaski konkurenta z cechami opisanymi w zastrzeżeniach patentowych.", "To, czy klienci kojarzą opaskę konkurenta ze spółką, która ma patent.", "To, czy wygląd opaski konkurenta wywołuje inne ogólne wrażenie niż wygląd opaski spółki."], correct: [0],
            explain: "Zakres patentu wyznaczają zastrzeżenia, więc o naruszeniu rozstrzyga porównanie produktu z cechami z zastrzeżeń. Kojarzenie przez klientów to kryterium z prawa znaków towarowych, a ogólne wrażenie to kryterium z prawa wzorów przemysłowych." },
          { id: "wp4", en: {"text": "A company makes a charger connector whose shape is necessary for the connector to fit the socket. The patent for this connector has expired. The company applies to register the shape of the connector as a trade mark and presents a survey showing that customers associate the shape with the company. What follows for protecting the shape as a trade mark?", "options": ["The shape can be a trade mark, because customers associate it with the company.", "The shape cannot be a trade mark, because it is necessary to obtain a technical result.", "The shape can be a trade mark, because the patent for the connector has already expired."], "explain": "A shape necessary to obtain a technical result cannot be a trade mark, even when customers associate it with one producer. The expiry of a patent does not open the way to protecting such a shape as a trade mark."}, text: "Spółka produkuje złącze do ładowarek, którego kształt jest niezbędny, żeby złącze pasowało do gniazda. Patent na to złącze wygasł. Spółka zgłasza kształt złącza jako znak towarowy i przedstawia badanie, z którego wynika, że klienci kojarzą ten kształt ze spółką. Jaki jest skutek dla ochrony kształtu jako znaku?",
            options: ["Kształt może być znakiem towarowym, bo klienci kojarzą go ze spółką.", "Kształt nie może być znakiem towarowym, bo jest niezbędny do uzyskania efektu technicznego.", "Kształt może być znakiem towarowym, bo patent na złącze już wygasł."], correct: [1],
            explain: "Kształt niezbędny do uzyskania efektu technicznego nie może być znakiem towarowym, nawet gdy klienci kojarzą go z jednym producentem. Wygaśnięcie patentu nie otwiera drogi do ochrony takiego kształtu jako znaku." },
          { id: "wp5", en: {"text": "A company has a trade mark registered at the Patent Office of the Republic of Poland for accounting software and for a restaurant table booking app. For more than five years since the right was granted, the company has genuinely used the mark only for accounting software. A competitor wants to use a similar name for a table booking app. What can the competitor do?", "options": ["Nothing, because as long as the company renews protection, the registration protects the mark for all listed services.", "Apply to invalidate the whole trade mark right, because the company does not use the mark for one of the services.", "Apply for a declaration that the trade mark right has lapsed as regards the table booking app."], "explain": "Non-use of a mark for an uninterrupted period of five years allows a declaration that the right has lapsed for the goods or services for which the mark was not used. Renewing protection does not release the owner from the duty to use the mark, and non-use leads to lapse, not to invalidation."}, text: "Spółka ma znak towarowy zarejestrowany w Urzędzie Patentowym RP dla oprogramowania księgowego i dla aplikacji do rezerwacji stolików w restauracjach. Przez ponad pięć lat od udzielenia prawa ochronnego spółka używa znaku rzeczywiście tylko dla oprogramowania księgowego. Konkurent chce używać podobnej nazwy dla aplikacji do rezerwacji stolików. Co konkurent może zrobić?",
            options: ["Nic, bo dopóki spółka przedłuża ochronę, rejestracja chroni znak dla wszystkich wpisanych usług.", "Wystąpić o unieważnienie całego prawa ochronnego, bo spółka nie używa znaku dla jednej z usług.", "Wystąpić o stwierdzenie wygaśnięcia prawa ochronnego w części dotyczącej aplikacji do rezerwacji stolików."], correct: [2],
            explain: "Nieużywanie znaku przez nieprzerwany okres pięciu lat pozwala stwierdzić wygaśnięcie prawa ochronnego w zakresie towarów lub usług, dla których znaku nie używano. Przedłużanie ochrony nie zwalnia z obowiązku używania znaku, a nieużywanie prowadzi do wygaśnięcia, a nie do unieważnienia." },
          { id: "wp7", en: {"text": "A well-known person, whose surname customers recognise at once, applies to register the surname as a trade mark for clothing. Another company has an earlier mark for clothing that differs from this surname by one letter and means nothing to customers. How is it assessed whether customers may confuse these marks?", "options": ["Only on the basis of the similarity of letters and sound, because a word mark protects the spelling.", "Globally, taking into account the meaning customers give to the signs, not only the similarity of letters and sound.", "Only on the basis of which mark was filed first."], "explain": "The likelihood of confusion is assessed globally, and the meaning of a sign for customers can neutralise the similarity of letters and sound. Which mark was filed first does not decide the likelihood of confusion."}, text: "Znana osoba, której nazwisko klienci od razu rozpoznają, zgłasza swoje nazwisko jako znak dla odzieży. Inna spółka ma wcześniejszy znak dla odzieży, który różni się od tego nazwiska jedną literą i dla klientów nic nie znaczy. Jak ocenia się, czy klienci mogą pomylić te znaki?",
            options: ["Wyłącznie na podstawie podobieństwa liter i brzmienia, bo znak słowny chroni zapis.", "Całościowo, z uwzględnieniem znaczenia, jakie klienci przypisują oznaczeniom, a nie tylko podobieństwa liter i brzmienia.", "Wyłącznie na podstawie tego, który znak zgłoszono wcześniej."], correct: [1],
            explain: "Ryzyko pomylenia ocenia się całościowo, a znaczenie oznaczenia dla klientów może zneutralizować podobieństwo liter i brzmienia. O ryzyku pomylenia nie decyduje to, który znak zgłoszono wcześniej." },
          { id: "wp8", en: {"text": "An online marketplace sells its own goods and shows the offers of third-party sellers in the same way, with its own logo, and it also stores and ships their goods. One third-party seller offers shoes bearing someone else's trade mark on the marketplace without the owner's consent. What decides whether the marketplace itself uses this mark?", "options": ["Only who is formally the seller in the contract with the customer.", "Only whether the marketplace knew about this offer.", "Whether a reasonably observant user links the sign with the marketplace's own services, which also depends on how offers are presented."], "explain": "Whether the marketplace uses the mark also depends on how users perceive the offer, and this is affected by the way offers are presented. Neither the formal role of the seller nor the marketplace's knowledge is the only criterion."}, text: "Platforma sprzedaży internetowej sprzedaje własne towary i pokazuje oferty sprzedawców zewnętrznych w ten sam sposób, ze swoim logo, a do tego przechowuje i wysyła ich towary. Jeden ze sprzedawców zewnętrznych oferuje na platformie buty z cudzym znakiem towarowym bez zgody uprawnionego. Od czego zależy, czy sama platforma używa tego znaku?",
            options: ["Wyłącznie od tego, kto jest formalnie sprzedawcą w umowie z klientem.", "Wyłącznie od tego, czy platforma wiedziała o tej ofercie.", "Od tego, czy uważny użytkownik łączy to oznaczenie z usługami samej platformy, na co wpływa także sposób prezentowania ofert."], correct: [2],
            explain: "O tym, czy platforma używa znaku, decyduje także to, jak użytkownik postrzega ofertę, a na to wpływa sposób jej prezentowania. Ani formalna rola sprzedawcy, ani wiedza platformy nie są jedynym kryterium." }
      ]
    }
  ]
};
window.WYKLADY.wlasnosc_przemyslowa_en = Object.assign({}, window.WYKLADY.wlasnosc_przemyslowa, {
  title: "Industrial property (EN)",
  code: "DESIGN",
  lang: "en"
});

/* Umowa na filmy dla kawiarni jako osobna sesja, na przykład dla małych grup. Język telefonów wybierasz przy tworzeniu sesji. */
window.WYKLADY.umowa = {
  title: "Umowa na filmy dla kawiarni",
  subtitle: "Prawo · ćwiczenie",
  code: "UMOWA",
  en: { title: "A video contract for a café", subtitle: "Law · exercise" },
  image: "cover.jpg",
  profile: [],
  /* gra z umową z wykładu AUTOR, szukana po rodzaju, a nie po miejscu na liście bloków */
  blocks: window.WYKLADY.prawo_autorskie.blocks.filter(function (b) { return b.mode === "umowa"; })
};

/* Prywatność. Pytania i reguły. Siedem kroków w kolejności slajdów prezentacji „Prywatność. Pytania i reguły”.
   Każdy krok to slajd z pytaniami, po nim w prezentacji jest slajd z regułą. Studenci widzą tylko wyniki grupy (bez reveal).
   Pytania z jednego slajdu otwierają się naraz (pole razem). */
window.WYKLADY.prywatnosc = {
  title: "Prywatność. Pytania i reguły",
  subtitle: "Prawo · wykład",
  code: "DANE",
  en: { title: "Privacy. Questions and rules", subtitle: "Law · lecture" },
  image: "prywatnosc.jpg",
  profile: window.WYKLADY.wolnosc_slowa.profile,
  blocks: [
    {
      id: "pr", title: "Prywatność", mode: "po-kolei", image: "prywatnosc.jpg",
      lead: "Pytania ze slajdu. Przy każdym wybierz jedną odpowiedź.",
      en: { title: "Privacy", lead: "Questions from the slide. Choose one answer for each." },
      razem: [["pr_w1", "pr_w2", "pr_w3"], ["pr_r1", "pr_r2", "pr_r3", "pr_r4", "pr_r5"], ["pr_s1", "pr_s2", "pr_s3"], ["pr_d1", "pr_d2", "pr_d3"], ["pr_ai1", "pr_ai2"]],
      questions: [
        /* krok 1, slajd „Czy telefon podsłuchuje nas, żeby dobrać reklamy?” */
        { id: "pr_p1", slajd: 2, text: "Czy telefon podsłuchuje nas, żeby dobrać reklamy?",
          options: ["Tak", "Nie", "Nie wiem"], correct: [1],
          explain: "Według FTC usługa Active Listening firmy Cox Media Group nie zbierała głosu. Trafne reklamy biorą się z danych o zachowaniu w sieci, zakupach i kontaktach. Kliknięcie regulaminu aplikacji nie jest zgodą na zbieranie nagrań.",
          en: { text: "Is our phone listening to us to pick the ads?", options: ["Yes", "No", "I don't know"],
            explain: "According to the FTC, Cox Media Group's Active Listening service did not collect voice data. Well-targeted ads come from data on online behaviour, purchases and contacts. Clicking through an app's terms is not consent to collecting recordings." } },

        /* krok 2, slajd „Wizerunek osoby znanej” */
        { id: "pr_w1", slajd: 8, sub: "Wizerunek osoby znanej", text: "Czy można bez zgody opublikować zdjęcie znanej osoby, kiedy kupuje bułki?",
          options: ["Tak", "Nie", "Zależy"], correct: [1],
          explain: "Bez zgody nie. Wyjątek dla osób powszechnie znanych obejmuje tylko zdjęcia związane z pełnieniem funkcji publicznych, a zakupy do nich nie należą.",
          en: { sub: "The image of a public figure", text: "Can you publish, without consent, a photo of a celebrity buying bread rolls?", options: ["Yes", "No", "It depends"],
            explain: "Not without consent. The exception for commonly known persons covers only images connected with their public functions, and shopping is not one of them." } },
        { id: "pr_w2", sub: "Wizerunek osoby znanej", text: "Czy można opublikować zdjęcie ministra z konferencji prasowej?",
          options: ["Tak", "Nie", "Zależy"], correct: [0],
          explain: "Zdjęcie z konferencji prasowej jest wykonane w związku z pełnieniem funkcji publicznej, a minister jest osobą powszechnie znaną.",
          en: { sub: "The image of a public figure", text: "Can you publish a photo of a minister at a press conference?", options: ["Yes", "No", "It depends"],
            explain: "A photo from a press conference is taken in connection with a public function, and a minister is a commonly known person." } },
        { id: "pr_w3", sub: "Wizerunek osoby znanej", text: "Czy można nagrać policjanta podczas interwencji i wrzucić nagranie do sieci?",
          options: ["Tak", "Nie", "Zależy"], correct: [2],
          explain: "Nagrywać wolno. Policjant zwykle nie jest osobą powszechnie znaną, więc publikacja rozpoznawalnej twarzy co do zasady wymaga zgody. Wyjątki to na przykład zamazanie twarzy, policjant jako szczegół zgromadzenia albo nadrzędny interes społeczny.",
          en: { sub: "The image of a public figure", text: "Can you film a police officer on duty and post the video online?", options: ["Yes", "No", "It depends"],
            explain: "Filming is allowed. An officer is usually not a commonly known person, so publishing a recognisable face as a rule requires consent. Exceptions include blurring the face, the officer being a mere detail of a public assembly, or an overriding public interest." } },

        /* krok 3, slajd „Prawda czy fałsz” (szybka runda) */
        { id: "pr_r1", slajd: 13, sub: "Prawda czy fałsz", text: "Znajomy może wrzucić moje zdjęcie z imprezy na publiczny profil bez pytania.",
          options: ["Prawda", "Fałsz"], correct: [1],
          explain: "Przepis o wizerunku nie rozróżnia, kto rozpowszechnia. Publiczny profil udostępnia zdjęcie nieograniczonemu kręgowi osób.",
          en: { sub: "True or false", text: "A friend may post my party photo on a public profile without asking.", options: ["True", "False"],
            explain: "The rule on a person's image applies to anyone who disseminates it, including friends. A public profile makes the photo available to an unlimited circle of people." } },
        { id: "pr_r2", sub: "Prawda czy fałsz", text: "Wysłanie zdjęcia do zamkniętej grupy nigdy nie jest rozpowszechnianiem.",
          options: ["Prawda", "Fałsz"], correct: [1],
          explain: "Ustawa nie podaje progu liczbowego. Kilku znajomych to co innego niż grupa setek osób, nad którą wysyłający nie ma kontroli.",
          en: { sub: "True or false", text: "Sending a photo to a closed group is never dissemination.", options: ["True", "False"],
            explain: "The statute sets no numerical threshold. A few friends are different from a group of hundreds of people over whom the sender has no control." } },
        { id: "pr_r3", sub: "Prawda czy fałsz", text: "Gdy rodzice nie mogą się porozumieć w istotnej sprawie dziecka, na przykład co do publikacji jego zdjęć w sieci, rozstrzyga sąd opiekuńczy.",
          options: ["Prawda", "Fałsz"], correct: [0],
          explain: "O istotnych sprawach dziecka rodzice decydują wspólnie, a gdy się nie porozumieją, rozstrzyga sąd opiekuńczy.",
          en: { sub: "True or false", text: "If parents cannot agree on an important matter concerning their child, such as posting the child's photos online, the guardianship court decides.", options: ["True", "False"],
            explain: "Parents decide important matters concerning a child jointly, and if they cannot agree, the guardianship court decides." } },
        { id: "pr_r4", sub: "Prawda czy fałsz", text: "Osoba, która dostała umówioną zapłatę za pozowanie i niczego wyraźnie nie zastrzegła, nie musi osobno zgadzać się na publikację.",
          options: ["Prawda", "Fałsz"], correct: [0],
          explain: "Zgoda nie jest potrzebna, jeśli osoba otrzymała umówioną zapłatę za pozowanie, chyba że wyraźnie zastrzegła inaczej.",
          en: { sub: "True or false", text: "A person who received the agreed payment for posing and made no express reservation does not need to consent to publication separately.", options: ["True", "False"],
            explain: "No consent is needed if the person received the agreed payment for posing, unless they expressly reserved otherwise." } },
        { id: "pr_r5", sub: "Prawda czy fałsz", text: "Zdjęcie zrobione przez znajomego należy do niego, więc może z nim zrobić, co chce.",
          options: ["Prawda", "Fałsz"], correct: [1],
          explain: "Fotograf może mieć prawo autorskie do zdjęcia, jeśli jest ono utworem, a osoba na zdjęciu ma prawo do wizerunku. Oba prawa mogą istnieć w tym samym zdjęciu.",
          en: { sub: "True or false", text: "A photo taken by a friend belongs to them, so they can do whatever they want with it.", options: ["True", "False"],
            explain: "The photographer may hold copyright in the photo if it is a work, and the person in it has a right to their image. Both rights can exist in the same photo." } },

        /* krok 4, slajd „Plecak, torba i telefon” */
        { id: "pr_s1", slajd: 16, sub: "Plecak, torba i telefon", text: "Czy policja może przejrzeć mój plecak na ulicy?",
          options: ["Tak", "Nie", "Zależy"], correct: [2],
          explain: "Może w ramach kontroli osobistej, która obejmuje bagaż podręczny. Potrzebuje uzasadnionego podejrzenia popełnienia czynu zabronionego albo uzasadnionego przypuszczenia, że osoba ma przy sobie na przykład broń lub inne niebezpieczne albo zakazane przedmioty. Protokół sporządza na żądanie, a na kontrolę przysługuje zażalenie do sądu rejonowego w terminie 7 dni.",
          en: { sub: "Backpack, bag and phone", text: "Can the police inspect my backpack in the street?", options: ["Yes", "No", "It depends"],
            explain: "Yes, as part of a personal check, which covers hand luggage. The police need a reasonable suspicion of a prohibited act or a reasonable belief that the person is carrying, for example, a weapon or other dangerous or prohibited items. A record is drawn up on request, and the check can be challenged by a complaint to the district court within 7 days." } },
        { id: "pr_s2", sub: "Plecak, torba i telefon", text: "Czy ochroniarz w galerii może zajrzeć do mojej torby?",
          options: ["Tak", "Nie", "Zależy"], correct: [1],
          explain: "Ustawa nie daje mu prawa do przeglądania bagażu. Może poprosić, a pokazanie torby jest dobrowolne.",
          en: { sub: "Backpack, bag and phone", text: "Can a security guard in a shopping centre look into my bag?", options: ["Yes", "No", "It depends"],
            explain: "The statute gives no power to check bags. A guard may ask, and showing the bag is voluntary." } },
        { id: "pr_s3", sub: "Plecak, torba i telefon", text: "Czy po zatrzymaniu muszę podać policji kod do telefonu?",
          options: ["Tak", "Nie", "Zależy"], correct: [1],
          explain: "Zatrzymany, tak jak podejrzany, nie musi podawać kodu. Sam telefon można jednak zatrzymać jako dowód.",
          en: { sub: "Backpack, bag and phone", text: "After an arrest, do I have to give the police my phone passcode?", options: ["Yes", "No", "It depends"],
            explain: "A detained person, like a suspect, does not have to give it. The phone itself may still be seized as evidence." } },

        /* krok 5, slajd „Czat, dowód w banku, post w modelu” */
        { id: "pr_d1", slajd: 21, sub: "Czat, dowód w banku, post w modelu", text: "Czy to, co piszę do ChatGPT, jest tajemnicą jak rozmowa z psychologiem?",
          options: ["Tak", "Nie", "Zależy"], correct: [1],
          explain: "Tajemnica zawodowa wiąże lekarza, psychologa i adwokata, a nie czatbota. Rozmowa może trafić do treningu modelu albo zostać ujawniona w sporze sądowym.",
          en: { sub: "Chatbots, ID scans and AI training", text: "Is what I write to ChatGPT confidential, like a conversation with a psychologist?", options: ["Yes", "No", "It depends"],
            explain: "Professional secrecy binds a doctor, a psychologist and a lawyer, not a chatbot. A chat may end up in model training or be disclosed in a lawsuit." } },
        { id: "pr_d2", sub: "Czat, dowód w banku, post w modelu", text: "Czy bank może zeskanować mój dowód osobisty?",
          options: ["Tak", "Nie", "Zależy"], correct: [2],
          explain: "Bank może skopiować dowód, gdy pozwala na to ustawa, przede wszystkim przepisy o przeciwdziałaniu praniu pieniędzy. Według UODO kopia musi być niezbędna.",
          en: { sub: "Chatbots, ID scans and AI training", text: "Can a bank scan my ID card?", options: ["Yes", "No", "It depends"],
            explain: "A bank may copy an ID card where a statute allows it, mainly the anti-money laundering rules. According to the Polish data protection authority, a copy must be necessary." } },
        { id: "pr_d3", sub: "Czat, dowód w banku, post w modelu", text: "Czy Meta może trenować AI na moich publicznych postach?",
          options: ["Tak", "Nie", "Zależy"], correct: [2],
          explain: "Meta trenuje AI na publicznych postach dorosłych użytkowników i powołuje się na prawnie uzasadniony interes. Ta podstawa jest w UE sporna. Według Meta posty osób, które złożyły sprzeciw, nie trafiają do dalszego trenowania. Sprzeciw nie obejmuje cudzych postów o Tobie.",
          en: { sub: "Chatbots, ID scans and AI training", text: "Can Meta train AI on my public posts?", options: ["Yes", "No", "It depends"],
            explain: "Meta trains AI on public posts of adult users and relies on legitimate interests. This legal basis is disputed in the EU. According to Meta, posts of users who objected are not used for further training. An objection does not cover other people's posts about you." } },

        /* krok 6, slajd „Media społecznościowe od 15 lat”, pytanie o zdanie bez właściwej odpowiedzi */
        { id: "pr_z1", slajd: 33, sub: "Media społecznościowe od 15 lat", text: "Czy zakaz kont do 15 lat chroni prywatność dzieci?",
          options: ["Tak", "Nie", "Nie mam zdania"], correct: [],
          explain: "Pytanie o zdanie. Zakaz może ograniczyć zbieranie danych o dzieciach przez platformy, ale każda weryfikacja wieku oznacza przetwarzanie danych o wieku, także osób dorosłych.",
          en: { sub: "Social media from age 15", text: "Does a ban on accounts under 15 protect children's privacy?", options: ["Yes", "No", "No opinion"],
            explain: "A question of opinion. A ban may limit the collection of children's data by platforms, but every age check means processing data about age, including that of adults." } },

        /* krok 7, slajd „Wizerunek przerobiony przez AI” */
        { id: "pr_ai1", slajd: 36, sub: "Wizerunek przerobiony przez AI", text: "Czy rozesłanie „rozebranego” przez AI zdjęcia koleżanki jest przestępstwem?",
          options: ["Tak", "Nie", "Zależy"], correct: [2],
          explain: "Karalność samego obrazu z AI przedstawiającego osobę dorosłą jest dziś sporna, dlatego poselski projekt w Sejmie ją dopisuje, a dyrektywa UE wymaga karania takich czynów od czerwca 2027 r. Już dziś mogą wchodzić w grę przepisy o znieważeniu i o podszywaniu się pod inną osobę. Rozpowszechnianie treści pornograficznych z wytworzonym albo przetworzonym wizerunkiem małoletniego uczestniczącego w czynności seksualnej jest przestępstwem już dziś, a roszczenia cywilne przysługują w każdym przypadku.",
          en: { sub: "An image altered by AI", text: "Is sharing an AI-\"undressed\" photo of a classmate a crime?", options: ["Yes", "No", "It depends"],
            explain: "Today it is disputed whether an AI image of an adult as such is punishable, which is why a bill pending in the Sejm adds it, and an EU directive requires such acts to be criminalised by June 2027. The rules on insult and on impersonating another person may already apply. Distributing pornographic content with a generated or altered image of a minor taking part in a sexual act is already a crime, and civil claims are available in every case." } },
        { id: "pr_ai2", sub: "Wizerunek przerobiony przez AI", text: "Czy odpowiada platforma, na której takie obrazy krążą?",
          options: ["Tak", "Nie", "Zależy"], correct: [2],
          explain: "Platforma traci ochronę przed odpowiedzialnością, jeśli wie o nielegalnej treści i bezzwłocznie jej nie usuwa ani nie blokuje do niej dostępu. Bardzo duże platformy muszą też oceniać ryzyko. Komisja Europejska prowadzi od stycznia 2026 r. postępowanie wobec X w sprawie Groka.",
          en: { sub: "An image altered by AI", text: "Is the platform where such images circulate liable?", options: ["Yes", "No", "It depends"],
            explain: "A platform loses its liability exemption if it knows about illegal content and does not promptly remove it or disable access to it. Very large platforms must also assess risks. Since January 2026 the European Commission has been conducting formal proceedings against X over Grok." } }
      ]
    }
  ]
};
window.WYKLADY.prywatnosc_en = Object.assign({}, window.WYKLADY.prywatnosc, {
  title: "Privacy. Questions and rules (EN)",
  code: "DATA",
  lang: "en"
});
