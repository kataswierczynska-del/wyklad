# Wykład na żywo. Instrukcja

Aplikacja ma dwa widoki. Studenci otwierają adres z kodem sesji (z kodu QR), wpisują nick i odpowiadają na telefonie. Prowadząca otwiera ten sam adres z dopiskiem `#panel` i steruje bramkami, głosowaniem i wynikami.

## Wypróbowanie bez internetu (tryb demo)

Dopóki w pliku `config.js` stoi `window.FIREBASE_CONFIG = null;`, aplikacja działa w trybie demo, w jednej przeglądarce.

1. Rozpakuj paczkę i otwórz w przeglądarce plik `index.html` z dopiskiem `#panel` w pasku adresu. Kliknij „Rozpocznij nową sesję”.
2. W drugiej karcie tej samej przeglądarki otwórz `index.html?k=KOD`, gdzie KOD to cztery znaki z panelu. Ta karta udaje telefon studenta. Kart studenckich może być kilka.
3. W panelu klikaj „Pierwsza bramka”, „Otwórz głosowanie”, „Zamknij”, „Pokaż wyniki” i „Dalej”. Strzałki na klawiaturze też przełączają kroki.

## Uruchomienie na wykładzie

### 1. Firebase (baza i logowanie)

1. Na console.firebase.google.com utwórz projekt, na przykład `uep-wyklady`.
2. Build → Authentication → Get started → Sign-in method. Włącz **Anonymous** i **Google**.
3. Build → Firestore Database → Create database, lokalizacja **europe-central2 (Warsaw)**, tryb **production**.
4. Firestore Database → zakładka **Rules**. Wklej całą zawartość pliku `firestore.rules`, wpisz w nim swój adres Gmail zamiast `TWOJ_ADRES@gmail.com` i kliknij **Publish**.
5. Project settings → Your apps → ikona `</>`. Skopiuj blok `firebaseConfig`.

### 2. Plik config.js

Wklej skopiowany blok tak, żeby wyglądało to w ten sposób:

```
window.FIREBASE_CONFIG = { apiKey: "...", authDomain: "...", projectId: "...", storageBucket: "...", messagingSenderId: "...", appId: "..." };
window.HOST_EMAIL = "twoj.adres@gmail.com";
```

### 3. Strona w internecie (GitHub Pages)

1. Załóż darmowe konto na github.com i utwórz repozytorium, na przykład `wyklad`, z zaznaczoną opcją „Public”.
2. W repozytorium kliknij Add file → Upload files i przeciągnij wszystkie pliki z paczki razem z folderem `img`. Zatwierdź przyciskiem „Commit changes”.
3. Settings → Pages → Source: **Deploy from a branch**, Branch: **main**, folder **/(root)**. Po minucie strona będzie pod adresem `https://TWOJ-LOGIN.github.io/wyklad/`.
4. Wróć do Firebase: Authentication → Settings → **Authorized domains** → Add domain → `TWOJ-LOGIN.github.io`.

### 4. Na wykładzie

1. Otwórz `https://TWOJ-LOGIN.github.io/wyklad/#panel`, zaloguj się przez Google i kliknij „Rozpocznij nową sesję”.
2. Poczekalnia pokazuje kod QR i liczbę osób, które dołączyły. Przycisk „Kod QR” na górze pokazuje kod w dowolnym momencie.
3. Każda bramka ma ten sam rytm: Dalej, Otwórz głosowanie, Zamknij, Pokaż wyniki. Blok „Czy to prawda?” otwiera dziewięć pytań naraz, pozostałe bloki idą pytanie po pytaniu.
4. Lista po lewej pozwala przeskoczyć do dowolnego pytania, na przykład wrócić do wyniku pytania 4 przy slajdzie o lasach.
5. Studenci w zakładce „Moje odpowiedzi” widzą każdą swoją odpowiedź obok wyniku sali.

## Kolejne wykłady

Pytania są w pliku `wyklady.js`. Nowy wykład to nowy wpis obok `wolnosc_slowa`, z blokami i pytaniami w tym samym układzie. Ilustracje bloków wrzuca się do folderu `img`. Po zmianie pliku trzeba go ponownie wgrać do repozytorium.

## Dane

Aplikacja zapisuje tylko nick i odpowiedzi. Nie zbiera imion, nazwisk ani adresów e-mail studentów. Listę nicków widzi wyłącznie prowadząca, a na ekranie są tylko zbiorcze wyniki.
