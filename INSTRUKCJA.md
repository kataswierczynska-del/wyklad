# Wykład na żywo: instrukcja

Strona: https://kataswierczynska-del.github.io/wyklad/ (studenci, kod sesji w adresie ?k=KOD).
Panel prowadzącej: ten sam adres z dopiskiem #panel, logowanie kontem Google z config.js.

Pliki leżą w głównym folderze repozytorium, bez podfolderów.
- index.html, app.js, style.css: aplikacja.
- config.js: konfiguracja Firebase, adres prowadzącej i dane administratora do informacji o danych.
- wyklady.js: wykłady, gry i pytania. Format opisany jest na początku pliku.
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
