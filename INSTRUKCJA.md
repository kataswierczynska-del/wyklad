# Wykład na żywo: instrukcja

Strona: https://kataswierczynska-del.github.io/wyklad/ (studenci, kod sesji w adresie ?k=KOD).
Panel prowadzącej: ten sam adres z dopiskiem #panel, logowanie kontem Google z config.js.

Pliki leżą w głównym folderze repozytorium, bez podfolderów.
- index.html, app.js, style.css: aplikacja.
- config.js: konfiguracja Firebase, adres prowadzącej i dane administratora do informacji o danych.
- wyklady.js: wykłady, gry i pytania. Format opisany jest na początku pliku.
- hasla.js: krótkie hasła do pytań, widoczne tylko w panelu i na pilocie. Telefony studentów tego pliku nie pobierają.
- firestore.rules: reguły bazy. Po każdej zmianie wklej je w konsoli Firebase (Firestore, zakładka Rules) i kliknij Publish.
- qrcode.min.js: biblioteka kodów QR (MIT, davidshimjs).
- umowa.js, umowa.css, umowa-klucz.js: gra „Umowa na filmy dla kawiarni”. Panel wczytuje umowa-klucz.js sam, a telefon studenta dopiero przy wynikach.
- obrazki: *.jpg (gry), av01–av12.webp (awatary), pose-*.webp (przewodniczka).

Aktualizacja: GitHub, Add file, Upload files, przeciągnij zmienione pliki, Commit changes. Po dwóch minutach odśwież panel.
Przed wykładem: w panelu wybierz wykład, kliknij Dalej, przy istniejącej sesji Zacznij od zera (dwa kliknięcia).
W czasie gry: duży zielony przycisk w panelu to następny krok, a oś nad treścią pokazuje fazę. Obok jest licznik, ile telefonów widzi bieżący krok i ile osób odpowiedziało. Gry po kolei mają wyniki po każdym pytaniu, ankiety i dopasowania mają wyniki raz, po całej grze.
Po wykładzie: Zakończ (dwa kliknięcia) zapisuje podsumowanie z wynikami zbiorczymi i usuwa uczestników, odpowiedzi i pytania z sali. Studenci widzą podsumowanie w Mój profil, Moje ćwiczenia. Swoje odpowiedzi mają zapisane tylko na swoim telefonie.
Koniec semestru: w panelu przycisk Usuń profile studentów.

Gra „Umowa na filmy dla kawiarni”: jest ostatnią grą w sesjach AUTOR i COPY oraz osobną sesją UMOWA (język telefonów wybierasz przy tworzeniu sesji). Każdy student wysyła umowę raz. Po kliknięciu Zamknij i pokaż wyniki panel liczy punkty, pokazuje medianę, rozkład wyników i to, ile osób zmieniło każde pole i oznaczyło każdy zapis. Pole „ranking dziesiątki na telefonach” dopisuje do wyników na telefonach dziesięć najwyższych wyników z nickami. Domyślnie jest wyłączone.

Grupy (od 10 grudnia 2026): przy tworzeniu sesji możesz wpisać nazwę grupy. „Zacznij od zera z nową grupą” odkłada obecną grupę razem z uczestnikami, odpowiedziami i wynikami, a „Zakończ” robi to samo przed wyczyszczeniem sesji. W „Wyniki grup i wznawianie” (na ekranie tworzenia sesji, w oknie Podsumowanie i na ekranie końcowym) widać wszystkie zapisane grupy danego kodu. Przycisk „Wznów tę grupę” przywraca wybraną grupę od miejsca, w którym skończyła, a telefony jej studentów od razu wracają do gry. Ta funkcja wymaga reguł bazy z 10 grudnia 2026 (kolekcja parked).

Publikowanie podsumowania (od 10 grudnia 2026): wyniki całej grupy w „Moje ćwiczenia” są domyślnie ukryte. Studenci widzą tam od razu tylko swoje odpowiedzi i wyjaśnienia. Podsumowanie grupy udostępniasz przyciskiem na ekranie końcowym albo w „Wyniki grup”, osobno dla każdej grupy.

Pilot na telefon (od 10 grudnia 2026): w oknie „Kod QR” jest kod „Pilot na Twój telefon”. Po zeskanowaniu i zalogowaniu tym samym kontem Google telefon pokazuje fazę, liczbę odpowiedzi i przyciski sterowania tą samą sesją, w której działa panel na komputerze.

Sudan (od 10 grudnia 2026). Na ekranach oczekiwania, czyli w poczekalni, po zapisaniu odpowiedzi, na pauzie i na końcu, co drugi krok zamiast prowadzącej pojawia się koń Sudan z myślą w chmurce. Informacja dla studentów jest wtedy w zielonym pasku obok. Myśli są w app.js w GUIDE.horseLines (polskie) i GUIDE.horseLinesEn (angielskie), a obrazki to sudan-czuwa.webp, sudan-zerka.webp, sudan-drzemie.webp i sudan-lagodny.webp. Żeby wyłączyć Sudana, wystarczy w config.js dopisać window.PRZEWODNIK = { kon: false }.

Nowy panel (od 16 grudnia 2026). Panel ma stałe menu po lewej: Pulpit (kod QR, krótkie podsumowanie w 4 zdaniach, gry z oznaczeniem, co już zrobione), Gra, Grupy i Pytania. Na pilocie są zakładki Pulpit, Gra i Pytania.
- Każdy krok gry otwierasz przyciskiem Otwórz. Kilka kroków naraz otwierasz, zaznaczając je i klikając Otwórz razem. Telefony pokazują wtedy wszystkie pytania tych kroków jako jedną serię.
- Przy każdym kroku i każdym pytaniu są przełączniki Wyniki, Podziały i Poprawne. Działają w każdej chwili, także przy powrocie do wcześniejszego kroku. Telefony pokazują to, co włączysz, aż do następnego głosowania.
- Po zamknięciu kroku wyniki pokazują się od razu, jeśli zaznaczone jest „Po zamknięciu od razu Wyniki”. To ustawienie jest wspólne dla komputera i pilota.
- Odliczanie 5 s albo 10 s: telefony pokazują licznik w rogu, a po zerze głosowanie zamyka się samo. Musi być otwarty panel albo pilot.
- Ponowne otwarcie zrobionego kroku wymaga drugiego kliknięcia. Wyniki tego kroku znikają wtedy z telefonów do kolejnego zamknięcia, a studenci mogą zmienić odpowiedzi.
- Pytania statystyczne: płeć (tylko wykłady polskie) oraz psy czy koty. Student odpowiada raz. Telefon pamięta odpowiedzi najdłużej 6 miesięcy i dodaje je sam na kolejnych wykładach. Nowe pytanie pojawia się samo. Podział jest ukryty, gdy którakolwiek grupa liczy mniej niż 5 osób.
- Numer slajdu przy kroku (pole slajd w wyklady.js) odpowiada slajdowi z kodem QR w prezentacji.
Reguły bazy z 16 grudnia 2026 dodają tylko kolekcję control (pilot otwarty bez kodu w adresie). Ich publikacja nie jest potrzebna, jeśli pilota otwierasz z kodu QR.
