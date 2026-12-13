# Lessons learned — dziennik błędów i problemów

Każdy błąd znaleziony podczas wdrożenia i testów, z przyczyną, naprawą i wnioskiem na przyszłość. Nowe wpisy dodajemy **na górze, tuż pod tym opisem** — przy każdym teście i commicie (jeśli nic nie znaleziono, piszemy to i podajemy, co sprawdzono). Zasady: `README.md` §4.

Format punktu: **Objaw** → **Przyczyna** → **Naprawa** → **Wniosek** (czego unikać).

## 2026-12-13 — 0.4.4: audyt zgodności

1. **Ta sama wartość w wielu widokach (`?? 20` w 7 plikach, `[10, 15, 20, 30]` w 2).**
   - Przyczyna: każdy nowy widok dopisywał własną wartość „na wszelki wypadek”, a `check` szukał tylko stałych o tej samej nazwie.
   - Naprawa: `OPTIONS` + `DEFAULT_SETTINGS` z uzupełnianiem braków przy wczytaniu; reguła `settings`.
   - Wniosek: wartość domyślną zapewnia warstwa danych, nie widok. Widok, który potrzebuje `??`, sygnalizuje brak w modelu danych.
2. **To samo zdarzenie świętowane różnie w różnych miejscach (cel dzienny w 3 wersjach; WRITE bez momentu maestrii).**
   - Przyczyna: kopiowanie kilku linii toast + dźwięk zamiast wywołania jednej funkcji; nowa ścieżka (WRITE) pominęła część zdarzeń.
   - Naprawa: `rewards.js` przyjmuje zdarzenia ze store i sam decyduje o toaście, dźwięku, wibracji i maestrii; reguła `rewards`.
   - Wniosek: zdarzenia (`recordAnswer`, `addXP`, `textDone`) zawsze przekazujemy w całości do jednego miejsca — nowe źródło XP automatycznie świętuje tak samo.
3. **Animacje i czasy rozproszone (11 `@keyframes` w 8 komponentach, `shake` 3 razy z różną amplitudą).**
   - Przyczyna: wygodniej dopisać keyframes w komponencie niż w pliku wspólnym.
   - Naprawa: `motion.js` (tempo) i `motion.css` (keyframes); reguła `motion`.
   - Wniosek: ruch to osobna kategoria jak kolor — tokeny, nie liczby.
4. **Dokument powtarzał wartości z kodu wbrew własnej zasadzie.**
   - Przyczyna: łatwiej napisać „60 s” niż „`SPEED_SECONDS`”; zasada nie miała strażnika.
   - Naprawa: koncepcja opisuje zamysł i wskazuje stałą; audyt przed każdym kamieniem milowym.
   - Wniosek: w dokumentach nazwa stałej zamiast jej wartości.
5. **Nowe reguły od razu znalazły 9 kolejnych przypadków, których ręczny przegląd nie wyłapał (klucze `localStorage`, tony, `DAY`, długość Drills w LISTEN…).**
   - Wniosek: każdy typ znaleziska z audytu zamieniamy w regułę `check`, zanim uznamy go za naprawiony.
6. **Przy przenoszeniu kodu: komentarz `//` wstawiony w środek wywołania (`$state(… // …)`) zepsuł build.**
   - Naprawa: komentarz po średniku. Wniosek: po zamianach skryptem zawsze build, nie tylko testy (testy nie kompilują komponentów).

## 2026-12-12 — 0.4.3: uwagi z testów na iPhonie

1. **Przewijanie ekranu głównego otwierało lekcję lub kartę słowa; „Add lesson” nie reagował na przycisk.**
   - Przyczyna: niewidoczny przełącznik haptyczny (`input switch`) leżał nad każdym przyciskiem w całej aplikacji. Na iOS dotknięcie, które zaczyna przewijanie, i tak „klikało” przełącznik, a ten przekazywał klik do przycisku. Przycisk `submit` w formularzu dostawał klik z przełącznika, a nie własny, więc formularz się nie wysyłał.
   - Naprawa: przełączniki tylko w ekranach nauki; klik przekazywany wyłącznie, gdy palec przesunął się o mniej niż 10 px.
   - Wniosek: każda nakładka nad przyciskami musi być testowana na przewijanej liście i w formularzu. Haptykę dodawać tam, gdzie jest potrzebna, nie globalnie.
2. **WRITE: „Next character” nie zmieniał znaku.**
   - Przyczyna: komponent trenera był ten sam dla kolejnych znaków, a jego stan (krok, Hanzi Writer) powstawał tylko raz, przy pierwszym znaku.
   - Naprawa: `{#key}` wokół trenera, czyli nowy komponent dla każdego znaku.
   - Wniosek: komponent, który przy montowaniu tworzy zewnętrzny obiekt (Hanzi Writer, canvas), musi być owinięty w `{#key}` zależny od danych.
3. **15/15 → „Almost flawless”.**
   - Przyczyna: jeden tekst dla przedziału ≥ 90%, bez osobnego przypadku 100%; teksty rozrzucone po `stats.js`.
   - Naprawa: `src/lib/messages.js` z osobnym przedziałem 100% i 16 wariantami; test pilnuje, że 15/15 nigdy nie mówi „almost”.
   - Wniosek: teksty zależne od wyniku testować na krańcach (0%, 100%).
4. **Zbyt szybkie przejście po poprawnej odpowiedzi i krótka przerwa przed panelem po błędnej.**
   - Przyczyna: automatyczne przejście po 1,1 s i animacja wjazdu panelu z opóźnionym przewinięciem.
   - Naprawa: przycisk Next, panel pojawia się od razu (krótkie przenikanie), przewinięcie w następnej klatce.
   - Wniosek: tempo nauki ustala użytkownik; automatyczne przejście odbiera szansę na przyjrzenie się odpowiedzi.
5. **Klawiatura systemowa wypychała pytanie poza ekran.**
   - Przyczyna: pole przewijane zawsze na samą górę ekranu (`scrollIntoView start`) plus zapas 60% wysokości na dole.
   - Naprawa: przewijanie o tyle, ile trzeba, żeby pole i podpowiedzi zmieściły się nad klawiaturą (`visualViewport`), ponowione, gdy pasek podpowiedzi rośnie.
   - Wniosek: przy klawiaturze iOS liczyć na `visualViewport`, nie na stałe przesunięcia.
6. **Podgląd innej opcji po odpowiedzi nie zaznaczał karty** (znalezione w przeglądarce).
   - Przyczyna: porównanie obiektów słowa (`o.w === peek`) — Svelte opakowuje obiekty w `$state` w proxy, więc to nie ten sam obiekt.
   - Naprawa: porównanie po `id`.
   - Wniosek: obiekty ze stanu porównywać po identyfikatorze, nie po referencji.
7. **Ekran główny nie ładował się po przeniesieniu tekstów** (znalezione w przeglądarce).
   - Przyczyna: import `NUDGE` z `messages.js` kolidował z lokalną stałą `NUDGE` w `Today.svelte`; testy jednostkowe nie kompilują komponentów.
   - Naprawa: import pod nazwą `nudgeText`.
   - Wniosek: po zmianach importów w komponentach zawsze otworzyć ekran w przeglądarce albo uruchomić build.

Sprawdzone: testy, `npm run check`, build, w przeglądarce na ekranie 375×812: ekran główny, Custom session z odznaczaniem typów, Next i podgląd opcji, stopniowy hint w Listening, karta słowa i Report (No audio / Wrong audio). Nie sprawdzone na prawdziwym iPhonie: przewijanie, klawiatura systemowa, rysowanie palcem.

## 2026-12-12 — 0.4.2: aktualizacja nie dotarła na serwer i do telefonu

1. **Po wgraniu `dist/` strona pokazywała starą wersję.**
   - Przyczyna: FileZilla nadpisywała tylko pliki o innym rozmiarze, a `index.html` i `sw.js` po nowym buildzie mają ten sam rozmiar (zmieniają się tylko hashe o stałej długości) — zostały stare i wskazywały stary kod.
   - Naprawa: te pliki wgrane ponownie z „zawsze nadpisuj”; w instrukcji wgrywania: „nadpisz, jeśli źródło jest nowsze”.
   - Wniosek: nigdy nie porównywać plików builda po rozmiarze; pliki bez hasha w nazwie (`index.html`, `sw.js`, `manifest.webmanifest`, `.htaccess`) wgrywać zawsze.
2. **Zainstalowana PWA na iPhonie nie odświeżała się.**
   - Przyczyna: iOS wznawia aplikację z pamięci zamiast ją przeładować, więc nowy service worker nie był szukany, a nawet pobrany czekał, aż wszystkie okna aplikacji zostaną zamknięte. Użytkownik nie miał jak tego zobaczyć ani wymusić.
   - Naprawa: `src/lib/update.js` — sprawdzanie przy każdym powrocie na ekran, kropka i przycisk „Update now”.
   - Wniosek: aplikacja instalowana na ekranie głównym musi sama mówić, że jest nowa wersja; pokazywać numer wersji w Settings, żeby dało się sprawdzić, co działa na telefonie.

Sprawdzone: testy (76/76), `npm run check`, build (service worker w trybie „prompt” zawiera obsługę `SKIP_WAITING`).

## 2026-12-11 — 0.4.1: odznaka, tydzień, poprawki ćwiczeń, dokumentacja

1. **Toast „Wood unlocked” na tle holo miał biały tekst.**
   - Przyczyna: `.toast` w `App.svelte` ustawia `color: var(--bg)`; styl komponentu (`.toast.svelte-xyz`, 2 klasy) wygrywa z globalnym `.holo` (1 klasa), więc `--on-holo` nie działało.
   - Naprawa: `.toast.holo { color: var(--on-holo) }`.
   - Wniosek: element, który może dostać klasę `.holo`, nie ustawia własnego koloru tekstu albo ma regułę `.x.holo`. Sprawdzać holo w obu motywach.
2. **Pasek celności Pinyin wyglądał na niedokończony** (szary → plamy → gradient → szary).
   - Przyczyna: gradient żywiołu Metal (perła → platyna 60% → lawenda 80% → mięta) jest zaprojektowany na okrągłe odznaki; na pasku 6 px o szerokości = wynik rozciąga się i wychodzą blade przystanki.
   - Naprawa: paski mają własne, równe przejście nasyconego koloru żywiołu (`--<żywioł>-c`).
   - Wniosek: gradienty odznak nie służą do wypełnień o zmiennej długości; każdy rodzaj wypełnienia sprawdzić przy kilku wartościach (10%, 50%, 90%).
3. **Ikony w kółkach Dictation i Tones nie były wyśrodkowane.**
   - Przyczyna: `Icon` ma `display: block`, a przyciski nie centrowały zawartości (w odróżnieniu od wspólnej klasy `.icon-btn`).
   - Naprawa: `display: grid; place-items: center`.
   - Wniosek: okrągłe przyciski z ikoną zawsze centrują siatką; nowe przyciski z ikoną najpierw porównać z istniejącymi klasami w `theme.css`.
4. **Celności z tego tygodnia nie dało się policzyć z istniejących danych.**
   - Przyczyna: liczniki `ok`/`bad` są skumulowane per słowo i umiejętność, bez podziału na dni.
   - Naprawa: dzienne liczniki `ok_<umiejętność>` / `bad_<umiejętność>` w `days` (łączą się między urządzeniami jak pozostałe pola). Dni sprzed zmiany nie mają danych, więc celność tygodnia pokazuje „—”, dopóki nie padną nowe odpowiedzi.
   - Wniosek: każdą liczbę, którą kiedyś można pokazać „za okres”, zapisywać od początku w dziennych podsumowaniach.
5. **Plan wdrożenia rozjechał się z aplikacją** (3 zakładki, 4 kropki, emoji, heatmapa, „Earth na później”), choć nazywał siebie źródłem prawdy.
   - Przyczyna: jeden dokument mieszał koncepcję, historię (kolejność etapów, odrzucone alternatywy) i rejestr decyzji; przy każdej zmianie aktualizowano tylko jedną sekcję.
   - Naprawa: `koncepcja-projektu.md` opisuje tylko stan obowiązujący, decyzje w `DECYZJE.md`, historia w CHANGELOG; `npm run check` sprawdza, że odwołania „koncepcja §N” z kodu prowadzą do istniejących sekcji, a ścieżki w dokumentach istnieją.
   - Wniosek: dokument „co obowiązuje” nie trzyma historii; zmiana zachowania = poprawka sekcji koncepcji w tym samym commicie.

Sprawdzone: testy (76/76), `npm run check`, build; w przeglądarce (375×812): odznaka niepełna i holo, Progress z danymi testowymi tygodnia, toast holo, karty Tones, wyśrodkowanie ikon w Dictation. Dane użytkownika przywrócone po testach.

## 2026-12-11 — 0.4.0: duża rozbudowa

1. **Podpowiedzi lądowały pod klawiaturą iOS, a stuknięcie tonu ją przywoływało.**
   - Przyczyna: położenie paska zależało od wysokości klawiatury liczonej z VisualViewport, którą iOS raportuje z opóźnieniem lub wcale; do tego każdy ton wywoływał `input.focus()`.
   - Naprawa: własna klawiatura (w aplikacji) albo podpowiedzi zawsze pod polem z przewinięciem pola na górę (w przeglądarce); taps nie zmieniają fokusu (`preventDefault` na pointerdown i mousedown).
   - Wniosek: **nie budować UI na pomiarze klawiatury systemowej.** Na iOS jedyne pewne rozwiązania to układ odporny na jej wysokość albo całkowite zastąpienie jej własną.
2. **Własna klawiatura zasłoniła Hint i „I don't know”.**
   - Przyczyna: pierwsza wersja dodawała odstęp tuż za polem, więc przyciski pod polem zjechały pod klawiaturę.
   - Naprawa: zapas na dole obszaru przewijania (`--kb-h`) zamiast odstępu w środku treści.
   - Wniosek: **elementy przyklejone do ekranu kompensujemy na poziomie kontenera przewijania**, nie w miejscu, w którym są używane. Złapane na zrzucie 375×812.
3. **Zdublowany przycisk Check** (w podpowiedziach i na klawiszu akcji). Naprawa: przy własnej klawiaturze tylko klawisz akcji.
4. **Brak dźwięku i wibracji na iPhonie.**
   - Przyczyna: Web Audio na iOS jest domyślnie „ambient” (wycisza go tryb cichy) i wstrzymywane w tle; Vibration API w Safari nie istnieje — w kodzie było `navigator.vibrate`, które na iOS po cichu nic nie robiło.
   - Naprawa: `audioSession.type = 'playback'`, odblokowanie przy każdym dotknięciu; haptyka przez natywny przełącznik pod palcem.
   - Wniosek: **funkcje platformy sprawdzamy na docelowym urządzeniu**, a „po cichu nic nie robi” traktujemy jak błąd. Ograniczenia (1 tyknięcie na stuknięcie od iOS 26.5) opisujemy w planie, żeby nie obiecywać więcej niż się da.

5. **OCR „szybkim” modelem chińskim myli znaki na zrzutach z pinyinem nad hanzi** (医生 → 医华, 药单子 → 区的子了, 吃药 → 吃东色), a etykiety „v.”/„n.” czyta jako znaki (色, 名).
   - Dokładniejszy model `tessdata_best` nie działa w tesseract.js (brak instrukcji SSE w WebAssembly) — sprawdzone, odrzucone.
   - Naprawa: dwa przebiegi (chiński + angielski) w dwóch rozdzielczościach i dopasowanie z trzech źródeł: znaki + pinyin nad nimi + tłumaczenie obok. Znak pod angielskim tekstem = szum; pojedynczy znak wymaga potwierdzenia pinyinem lub tłumaczeniem.
   - Wniosek: **OCR traktujemy jak podpowiedź, nie wynik** — zawsze ekran do zatwierdzenia, a jakość mierzymy na prawdziwym materiale (`class-26.png`), nie na sztucznym.
6. **PDF zapisał 子 jako podobny znak-pierwiastek ⼦ (U+2F26)**, więc 药单子 „nie istniało” w słowniku. Naprawa: normalizacja NFKC tekstu z PDF. Wniosek: **tekst z zewnętrznych plików zawsze normalizujemy** przed porównaniem ze słownikiem.
7. **Ta sama częstość dla dwóch wymów** (单子 dān zi / dān zǐ) dawała przypadkową kolejność i „only son” zamiast „list”. Naprawa: przy remisie najpierw wymowa z większą liczbą znaczeń. Wniosek: lista częstości jieba liczy znaki, nie wymowy — remisy trzeba rozstrzygać jawnie.
8. **Biblioteka PDF (1,7 MB) trafiłaby do pamięci offline każdego użytkownika.** Naprawa: `globIgnores` w service workerze; ładuje się tylko przy imporcie. Wniosek: po dodaniu biblioteki sprawdzamy, co ląduje w precache.
9. **Najkrótsze zdania przykładowe były bezwartościowe** („好嘞！”, „真好！”), a trzy zdania różniły się jednym znakiem („他是医生。/ 她是医生。/ 我是医生。”). Naprawa: wybór zdań o długości bliskiej 9 znakom i odrzucanie prawie identycznych. Wniosek: **„najkrótsze” ≠ „najlepsze do nauki”** — dane z automatu oglądamy na kilku słowach przed wdrożeniem.
10. **Pinyin zdań wybierał rzadką wymowę** (会 kuài zamiast huì, 给 jǐ zamiast gěi), bo częstości z listy HSK i z jieba mają różne skale. Naprawa: najpierw wymowa ze słowem HSK, potem najczęstsza. Wniosek: **nie porównujemy liczb z dwóch różnych źródeł bez sprowadzenia ich do jednej skali.**
11. **Opisy części znaków przy pierwszym otwarciu karty były puste** — indeks słów budował się dopiero przy zdaniach, które renderują się później. Naprawa: wspólna funkcja `index()` budująca indeks przy pierwszym użyciu. Wniosek: leniwy cache nie może zależeć od kolejności renderowania.
12. **Pierwsza wersja serii z mrożeniem przerywała serię, gdy dziś i wczoraj nie było celu**, choć wczoraj powinno zostać zamrożone. Przyczyna: warunek „mrożenie tylko wewnątrz trwającej serii” sprawdzany od strony dzisiejszej. Naprawa: mrożenie przydzielane wstępnie, a na końcu usuwane te, które nie łączą się z wcześniejszym dniem z celem. Wniosek: **reguły czasowe testujemy na kalendarzu z konkretnymi datami** (`tests/game.test.js`), nie „na oko”.
13. **Pieczęcie za dawny postęp nie pojawiały się** (0 / 12 mimo maestrii), bo były przyznawane tylko na końcu sesji. Naprawa: przy starcie aplikacji ciche przyznanie zasłużonych wstecz. Wniosek: nowa funkcja liczona z historii musi od razu odzwierciedlać historię.
14. **Pierścień celu jako SVG złamał regułę „ikony tylko w icons.js”** (`npm run check`). To wizualizacja, nie ikona → przerobiona na CSS (conic-gradient + maska). Wniosek: strażnik projektu wyłapuje też dobre intencje — reguła zostaje, wizualizacje robimy w CSS.
15. **„Build the sentence”: kafelki nie znikały z puli po wybraniu**, a kolejne kliknięcia nic nie dawały. Przyczyna: `$state` opakowuje obiekty w proxy, więc `chosen.includes(tile)` porównywało proxy z oryginałem (zawsze false), a powtórzony klucz `{#each}` zatrzymał renderowanie. Naprawa: w stanie trzymamy **identyfikatory**, nie obiekty. Wniosek: **w Svelte 5 nie porównujemy obiektów ze stanu przez `===`/`includes`** — porównujemy id.
16. **Fill the gap podsuwał dziwne homofony** (马麻 obok 妈妈) — `hanziOptions` celowo bierze homofony do pytań o słuchanie. Naprawa: osobne dystraktory dla luki (słowa z lekcji, częste słowa HSK). Wniosek: dystraktory dobieramy do celu ćwiczenia, nie używamy jednej funkcji do wszystkiego.
17. **Lista HSK ma dwie wymowy z tym samym poziomem i rankingiem** (会 huì/kuài, 给 gěi/jǐ). Naprawa: remis rozstrzyga liczba znaczeń. Wniosek: dane źródłowe mają remisy — każde sortowanie potrzebuje jawnego, sensownego rozstrzygnięcia.
18. **Enter zatwierdzający odpowiedź zamykał od razu panel wyniku** — przy błędzie nie było widać poprawnej odpowiedzi. Przyczyna: Svelte montuje panel w mikrozadaniu, zanim to samo zdarzenie `keydown` dotrze do `window`, a nasłuchiwacz dodany w trakcie propagacji też je dostaje. Naprawa: panel ignoruje zdarzenia starsze niż on sam (`e.timeStamp > born`). Wniosek: **skróty klawiszowe w komponentach pojawiających się po naciśnięciu klawisza muszą odrzucać to samo naciśnięcie**; testujemy klawiaturą, nie tylko kliknięciem.
19. **Pole rysowania tworzone w `$effect` odbudowywałoby się (i kasowało rysunek) przy każdej zmianie propsów** czytanych w środku — np. po włączeniu podpowiedzi albo po wyniku. Naprawa: tworzenie w `untrack()`, a zmiany (kontur) w osobnym efekcie wywołującym metody istniejących obiektów. Wniosek: **obiekty imperatywne (Hanzi Writer, wykresy, mapy) tworzymy raz, poza śledzeniem zależności**, i tylko je aktualizujemy.
20. **Ciemny motyw nie miał koloru `--earth-c`** — żywioł istniał w palecie, ale nikt go nie używał, więc brak nie był widoczny. Wniosek: przy dodawaniu zmiennej do jasnego motywu od razu sprawdzamy ciemny (`npm run check` mógłby to w przyszłości porównywać automatycznie).

## 2026-12-11 — 0.3.1: powitanie

1. **Kropki 7 dni były niezrozumiałe.**
   - Przyczyna: wskaźnik bez podpisu, w dodatku prawie pusty przy nowym użytkowniku (5 pustych kropek + jedna pełna wygląda jak błąd, nie postęp).
   - Naprawa: usunięte.
   - Wniosek: **wskaźnik bez etykiety nie istnieje dla użytkownika.** Ocenić go w stanie nowego użytkownika (prawie pusty), nie tylko w stanie „ładnym”.
2. **Pod powitaniem było tylko „22 new”.**
   - Przyczyna: linia składała się tylko z niezerowych liczników; u nowego użytkownika zostawał jeden, bez czasownika i bez zachęty.
   - Naprawa: osobne zdanie z następnym krokiem + linia postępu zawsze z liczbą nauczonych słów.
   - Wniosek: **tekst pomocniczy zawsze pełnym zdaniem z działaniem**, a liczby jako druga linia.

Sprawdzone: 46/46 testów, `npm run check`, build, podgląd 375×812.

## 2026-12-11 — 0.3.0: uwagi z testów na serwerze i przegląd danych

1. **Hint w pytaniu o pinyin odtwarzał dźwięk tylko raz.**
   - Przyczyna: przycisk Hint był wyłączany po użyciu (`disabled={hint}`) — reguła słuszna dla podpowiedzi tekstowych, przeniesiona bez zastanowienia na dźwięk.
   - Naprawa: po pierwszym użyciu przycisk zmienia się w „Listen again” i działa za każdym razem.
   - Wniosek: **akcja powtarzalna (odtwarzanie) nigdy nie jest jednorazowa.** Jednorazowe może być tylko odsłonięcie informacji.
2. **`mifan` w pytaniu „How is it read?” wymagało klikania mi → ton → fan → ton.**
   - Przyczyna: po każdym wpisanym znaku aktywna była *ostatnia* sylaba — projekt zakładał pisanie sylaba po sylabie, a naturalnie wpisuje się całe słowo. Wrażenie „na localhoście działało” wzięło się z porównania z pytaniem Listening/Recall (tryb `hanzi`), które pokazuje podpowiedzi pinyinu i hanzi; w pytaniu o pinyin podpowiedzi z tonami celowo nie ma, bo zdradzałyby odpowiedź. To nie była różnica serwer vs. komputer.
   - Naprawa: rząd tonów celuje w pierwszą sylabę bez tonu i sam przechodzi dalej.
   - Wniosek: **projektować pod najszybszą realną ścieżkę** (całe słowo + same tony) i testować ją wprost. Gdy ten sam komponent działa różnie w różnych pytaniach, różnicę trzeba wyjaśnić w UI albo zrównać zachowanie.
3. **Wybrany ton neutralny był w polu nieodróżnialny od „jeszcze bez tonu”.**
   - Przyczyna: oba stany wyświetlały się jako goła sylaba (`zi`), więc tekst pola — jedyne źródło stanu — tracił informację.
   - Naprawa: wybrany ton neutralny zapisujemy kropką (`·zi`, konwencja słownikowa).
   - Wniosek: **jeśli tekst jest jedynym źródłem stanu, każdy stan musi mieć w nim inną postać.**
4. **Definicje zawierały wymowę tajwańską („with (Taiwan pr. [hàn])”) i znaczenia tylko tajwańskie.**
   - Przyczyna: filtr usuwał tylko znaczenia *zaczynające się* od „Taiwan pr”; wtrącenia w środku i znaczniki „(Tw)” przechodziły.
   - Naprawa: `scripts/meanings.js` — usuwanie wtrąceń, odrzucanie znaczeń regionalnych i odsyłaczy, testy na prawdziwych przykładach.
   - Wniosek: **czyszczenie danych testujemy na próbce prawdziwych rekordów**, nie na wyobrażonym formacie. Przed napisaniem reguł policzyć wzorce (tu: 13 wtrąceń „pr.”, 29 „(Tw)”, 47 „variant”).
5. **Pierwsza wersja czyszczenia popsuła 和: główne znaczenie trafiło do „regionalnych”, na pierwsze miejsce wyszło „old variant of 和”.**
   - Przyczyna: test na znaczenia regionalne był wykonany na tekście *przed* usunięciem wtrącenia „(Taiwan pr. [hàn])”.
   - Naprawa: klasyfikacja po oczyszczeniu tekstu.
   - Wniosek: **kolejność kroków w potoku danych ma znaczenie** — najpierw normalizacja, potem klasyfikacja. Wykryte dzięki wydrukowi kilku haseł po każdej przebudowie.
6. **Ta sama wersja dodała ok. 220 „słów” będących samymi nazwiskami (11 966 → 12 189).**
   - Przyczyna: zmiana reguły „brak znaczeń → pomiń wymowę” na „użyj czegokolwiek, co zostało”.
   - Naprawa: nazwiska i odsyłacze są odrzucane całkowicie; fallback tylko dla „used in” i znaczeń archaicznych/dialektalnych.
   - Wniosek: **po każdej transformacji danych porównać liczby przed i po.** Nagły skok to prawie zawsze błąd.
7. **35% słów słownika (4 200) nie miało naturalnego nagrania.**
   - Przyczyna: przy MVP założono, że audio-cmn pokrywa „prawie wszystko”, bez zmierzenia pokrycia. Słowa dodawane do własnych lekcji czytał robotyczny głos systemowy.
   - Naprawa: nagrania neuronowe dla wszystkich brakujących słów (`npm run word-audio`).
   - Wniosek: **pokrycie zasobów mierzymy skryptem** (ile rekordów ma audio, kreski, definicję), zanim uznamy dane za kompletne.
8. **Błędne opcje „used in 上声” i „abbr. for 本, Japan” w pytaniu Meaning.**
   - Przyczyna: dystraktory brane z całego słownika bez oceny, czy znaczenie wygląda jak prawdziwe tłumaczenie.
   - Naprawa: pomijamy znaczenia opisowe i zawierające hanzi; test na 40 losowaniach.
   - Wniosek: **dystraktor musi być wiarygodny** — opcja, którą da się odrzucić bez znajomości słowa, obniża wartość pytania.
9. **Ekran główny nie dawał informacji zwrotnej po lekcji.**
   - Przyczyna: ekran pokazywał tylko listę lekcji; postęp był widoczny jedynie w kropkach słów.
   - Naprawa: powitanie z liczbą słów do powtórki i nowych, kropki 7 dni, boks z wynikiem i rekomendacją, procent przy lekcji.
   - Wniosek: **każdy ekran odpowiada na pytania „co się zmieniło?” i „co dalej?”.**
10. **Dwa boksy naraz (wynik + konto) spychały przyciski w dół** — złapane na zrzucie 375×812. Naprawa: jeden boks naraz, wynik sesji ma pierwszeństwo.
11. **Znany, nienaprawiony:** gdy biblioteka ma tylko 1 słowo, sesja układa wszystkie pytania Meaning przed Pinyin (kolejność „od łatwych” w obrębie słowa), więc kilka identycznych pytań wypada pod rząd. Przypadek brzegowy (domyślnie są 3 lekcje × 10 słów); do poprawy przy przeglądzie algorytmu.

Sprawdzone: 47/47 testów, `npm run check`, build bez ostrzeżeń, w przeglądarce 375×812: ekran główny (powitanie, kropki dni, oba boksy, zamykanie i zapis daty), procenty lekcji, pytanie o pinyin dla 米饭 (`mifan` → 3 → 4 → „Check mǐ fàn”), „Listen again” (3 odtworzenia z 3 kliknięć), odtwarzanie nagrania neuronowego (`audio/mpeg`). Niesprawdzone: prawdziwy telefon i wersja na serwerze.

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
