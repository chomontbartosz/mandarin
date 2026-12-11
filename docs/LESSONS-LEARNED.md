# Lessons learned — dziennik błędów i problemów

Każdy błąd znaleziony podczas wdrożenia i testów, z przyczyną, naprawą i wnioskiem na przyszłość. Nowe wpisy dodajemy **na górze, tuż pod tym opisem** — przy każdym teście i commicie (jeśli nic nie znaleziono, piszemy to i podajemy, co sprawdzono). Zasady: `README.md` §4.

Format punktu: **Objaw** → **Przyczyna** → **Naprawa** → **Wniosek** (czego unikać).

## 2026-12-11 — 0.2.0: uwagi z testów użytkownika i przebudowa

1. **Wpisanie `er` dawało dwie sylaby `e` + `r`.**
   - Przyczyna: pole dzieliło wpis od razu na liczbę sylab odpowiedzi (`split(letters, n)`). Dla 儿子 (2 sylaby) jedyny podział `er` na 2 to `e` + `r` — oba są w tabeli sylab.
   - Naprawa: podczas pisania dzielimy bez znajomości odpowiedzi (najdłuższe pasujące sylaby); wymuszenie liczby sylab dopiero przy sprawdzaniu.
   - Wniosek: **interfejs nie może korzystać z wiedzy o poprawnej odpowiedzi** — to zdradza odpowiedź i daje dziwne stany pośrednie. Testy muszą obejmować niedokończone wpisy, nie tylko gotowe słowa.
2. **Po wyborze tonu pole nadal pokazywało `erzi`, a dwa boksy sugerowały, że „Check” sprawdza jedną sylabę.**
   - Przyczyna: tony trzymane w osobnej tablicy niezwiązanej z tekstem pola; brak etykiety i podglądu całej odpowiedzi.
   - Naprawa: jedno źródło stanu — tekst pola (tony zapisane w nim jako znaki); wiersz „Tone for”; „Check ér zi”.
   - Wniosek: **stan widoczny dla użytkownika ma jedno źródło**. Dwa równoległe stany (tekst + tablica tonów) zawsze się rozjadą.
3. **Kropki żywiołów i ramka maestrii wyglądały blado i rozmyto.**
   - Przyczyna: pastelowe kolory dobrane do gradientów holo użyte też na 7-pikselowych kropkach; poświata `box-shadow` z blurem; ramka 1,5 px z pastelowego gradientu na jasnym tle.
   - Naprawa: osobne nasycone kolory „klejnotów” do małych elementów, bez blura; mocniejszy gradient ramki + opalizujące tło boksu.
   - Wniosek: **małe elementy potrzebują wyższego nasycenia i kontrastu niż duże powierzchnie.** Pastel działa na karcie 200 px, nie na kropce 9 px. Testować na prawdziwym rozmiarze, w obu motywach.
4. **Emoji jako ikony wyglądały tanio i niespójnie** (różny wygląd na iOS/Android/macOS, przypadkowe proporcje przycisków audio).
   - Naprawa: biblioteka SVG `icons.js` + `Icon.svelte`; jeden komponent `AudioButtons`.
   - Wniosek: **żadnych emoji w UI** — teraz pilnuje tego `npm run check` (reguła `icons`).
5. **Czytanie zdań brzmiało robotycznie.**
   - Przyczyna: `speechSynthesis` używa domyślnego, kompaktowego głosu systemu (np. Tingting na Apple).
   - Naprawa: nagrania neuronowe generowane raz (`npm run tts`) + wybór najlepszego głosu systemowego jako zapas.
   - Wniosek: dla stałych treści **generuj audio raz przy budowaniu**, zamiast syntezować na urządzeniu.
6. **Kolory wpisane na sztywno w 9 komponentach mimo zasady „tylko theme.css”.**
   - Przyczyna: zasada była tylko zapisana w planie, nikt jej nie sprawdzał; tekst na holo wymagał ciemnego koloru w obu motywach i został wpisany lokalnie.
   - Naprawa: tokeny `--on-holo`, `--on-holo-2` i inne w `theme.css`; reguła `colours` w `scripts/check.js`.
   - Wniosek: **zasada bez automatycznego strażnika zostanie złamana.** Każda reguła SoT dostaje sprawdzenie w `check.js`.
7. **Plan zawierał kopię struktury projektu i tabel kolorów** — po pierwszych zmianach już nieaktualne.
   - Naprawa: plan trzyma intencję, wartości tylko w kodzie, mapa tylko w README (reguła `readme` sprawdza kompletność mapy).
   - Wniosek: **nie kopiuj wartości do dokumentacji** — wskaż plik.
8. **Brak sortowania „Strongest first”** — dodane. Wniosek: przy filtrach/sortowaniach od razu dodawać odwrotność, jeśli ma sens.
9. **Błąd kompilacji: `{@const}` wewnątrz `<li>`.**
   - Przyczyna: w Svelte 5 `{@const}` musi być bezpośrednio w bloku `{#if}`/`{#each}`/…, nie w elemencie HTML.
   - Wniosek: `{@const}` stawiać zaraz po otwarciu bloku, przed elementami.

10. **Podgląd na przycisku „Check” pokazywał `e r` po wpisaniu `er`** (znaleziony w przeglądarce, po naprawie punktu 1).
    - Przyczyna: podgląd używał funkcji końcowej, która wymusza liczbę sylab z odpowiedzi.
    - Naprawa: podgląd pokazuje dokładnie wpisane sylaby (`formatInput`).
    - Wniosek: ten sam błąd co w punkcie 1, tylko w innym miejscu — **po naprawie szukaj wszystkich miejsc, które używają tej samej logiki**.
11. **Diamenty maestrii prawie niewidoczne** na opalizującym tle (biel na pastelu) — dodany fasetowany gradient i ciemniejsza krawędź. Wniosek: element „nagrody” sprawdzać na tle, na którym naprawdę stoi.
12. **Ikona żółwia nieczytelna w 18–20 px** (szczegóły skorupy zlewały się w kreskę). Naprawa: prostsza sylwetka, wyśrodkowana w siatce. Wniosek: **ikony projektować i oceniać w docelowym rozmiarze**, nie tylko w powiększeniu.
13. **Perłowa ramka zardzewiałej maestrii raziła w ciemnym motywie** (prawie biała na czarnym) — osobna, ciemniejsza wartość `--pearl-edge` dla Obsidian.

Sprawdzone: 32 testy, build bez ostrzeżeń, `npm run check` (także celowe naruszenia: kolor, font, emoji, plik bez opisu — wszystkie wyłapane), ręcznie w przeglądarce (375×812, oba motywy): pytanie o pinyin dla 儿子 (`er` → jedna sylaba, ton → pole `ér zi`, „Tone for”, „Check ér zi”, poprawna odpowiedź → odblokowanie Metal i iskry), przyciski audio w pytaniu słuchania i karcie słowa, nagranie zdania w READ (`t1-1.mp3`), Strongest first, wiersze z maestrią i diamenty, 3 prototypy. Dane testowe w przeglądarce przywrócone do stanu sprzed testu.

## 2026-12-11 — 0.1.0: budowa MVP

1. **Dysk zapełnił się podczas pobierania nagrań.**
   - Przyczyna: pełny `git clone` repozytorium audio-cmn (wszystkie wersje jakości i historia) na prawie pełny dysk.
   - Naprawa: nagrania serwowane z CDN jsDelivr przypiętego do commita; lokalnie tylko listy plików.
   - Wniosek: **przed pobraniem dużych zasobów sprawdź `df -h` i rozmiar** (płytki clone, `sparse-checkout`, API zamiast clone).
2. **Ta sama karta i pytanie o to samo słowo jedno po drugim; 3 karty nowych słów z rzędu.**
   - Przyczyna: kolejność pytań nie uwzględniała kart nowych słów.
   - Naprawa: reguły `order()` w `quiz.js` — po karcie 1–2 inne pytania, żadna nowa karta zaraz po karcie, nigdy to samo słowo dwa razy z rzędu; test „no repeats in a row”.
   - Wniosek: reguły kolejności zawsze pokrywać testem na prawdziwym słowniku.
3. **Dwie identyczne opcje odpowiedzi** (to samo hanzi z inną wymową).
   - Naprawa: `fill()` w `distractors.js` usuwa duplikaty po hanzi. Wniosek: deduplikować po tym, co **widzi** użytkownik, nie po ID.
4. **Monotonna pierwsza sesja** (3 nowe słowa × same pytania o znaczenie).
   - Naprawa: przy dopełnianiu sesji umiejętności się zmieniają. Wniosek: symulować pierwszą sesję nowego użytkownika.
5. **Ostrzeżenia Svelte (`state_referenced_locally`, zmienna nie-`$state`).** Naprawa: `untrack()` i `$state()`. Wniosek: build ma mieć 0 ostrzeżeń.
6. **Snippet zadeklarowany w elemencie** (`Reader`) — błąd zakresu. Wniosek: snippety na najwyższym poziomie komponentu.
7. **Ogromny tekst przycisku „Got it”**: lokalna klasa `.big` zderzyła się z globalną `.btn.big`. Naprawa: zmiana nazwy na `.glyph`. Wniosek: lokalne klasy nie mogą mieć nazw klas globalnych z `theme.css`.
8. **Holo niewidoczne na odznakach i pasku postępu** — tło komponentu nadpisywało `.holo`. Naprawa: `!important` w `.holo`. Wniosek: warstwa efektów musi wygrywać ze stylami komponentów.
9. **`.holo-ring::before` z `z-index` zawodny** — zastąpione techniką gradientowej ramki (`padding-box` / `border-box`).
10. **Pieczęć 精 ucięta** przez `overflow: hidden` karty — przeniesiona poza kartę. Wniosek: elementy „wystające” poza kartę nie mogą być jej dziećmi.
11. **Czarne iskry ✦** — `shapeFromText` jest jednokolorowy. Naprawa: osobny kształt dla każdego koloru.
12. **Znak interpunkcyjny sam w nowej linii** (READ) — sklejanie interpunkcji z poprzednim słowem (`white-space: nowrap`). Pinyin sąsiednich znaków się zlewał → odstęp w `rt`.
13. **Panel informacji zwrotnej poza ekranem** — `scrollIntoView`. Wniosek: testować na 375×812.
14. **Forma pytania zmieniała się po odpowiedzi** (słowo przestawało być „słabe”) — forma zamrożona na czas kroku.
15. **Awaria przy zamykaniu arkusza „New lesson”** (`Cannot read properties of null (reading 'title')`) — `form = null` w trakcie animacji wyjścia. Naprawa: osobny `formOpen`, `form` zawsze obiektem. Wniosek: **dane arkusza nie mogą znikać przed końcem animacji zamknięcia.**
16. **„Server error (502)” bez serwera** — przyjazny komunikat offline + przepisywanie ścieżki w proxy Vite.
17. **„1 words”** — poprawiona liczba mnoga.
18. **Zardzewiała maestria wyszarzała cały chip** — tylko ramka zmienia się na perłową, słowo zostaje czytelne.
19. **„Well done” przy wyniku 0/5** — tytuł podsumowania zależy od wyniku.

Nie sprawdzone w 0.1.0: `api.php` z prawdziwą bazą MySQL (brak MySQL lokalnie), instalacja PWA na telefonie, pasek podpowiedzi nad klawiaturą iOS, dźwięk z głośnika telefonu.
