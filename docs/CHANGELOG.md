# Changelog

Nowe wpisy dodajemy **na górze, tuż pod tym opisem**. Każdy wpis: data i tytuł, a w nim *co zmienione → na co → dlaczego → które pliki*. Zasady: `README.md` §4.

## 2026-12-16 — 0.5.9: poprawki końca sesji na małych ekranach

- **Kafelki Unlocked wystawały poza ekran** (np. „Wood ×3” z listą słów). Co: kolumny siatki `minmax(0, 1fr)`, nazwa bez łamania, umiejętność przed słowami. Dlaczego: długi, niełamany tekst poszerzał kolumnę. Plik: `src/ui/Summary.svelte`.
- **Ekrany świętowania na wąskich i niskich telefonach.** Co: wachlarz 3 kart zwęża się do szerokości ekranu, siatka 4–5 kart zawsze 3 w rzędzie, karta pokazuje 2 słowa + „+N” i nie łamie słowa w środku, sceny przewijają się na niskich ekranach zamiast ucinać przycisk; przyciski podsumowania układają się w dwa rzędy zamiast łamać etykietę. Sprawdzone na 320, 375 i 430 px. Pliki: `src/ui/RevealElements.svelte`, `src/ui/RevealMastery.svelte`, `src/ui/Summary.svelte`.
- **Teksty.** „+1 daily badge today” → „Daily badge earned: Earth” (dziennie jest jedna odznaka danego żywiołu, więc nazywamy je zamiast liczyć); „today 138 / 100” → „Today’s goal: 138 / 100”; na ekranie głównym „Earned today” → „Badge earned today”. Pliki: `src/lib/messages.js` (`badgesWon`, `badgeTip`), `src/ui/Summary.svelte`.
- Testy: `tests/reveal.test.js`. Dokumenty: `docs/koncepcja-projektu.md` §12.2.

## 2026-12-16 — 0.5.8: nowy koniec sesji — ekran żywiołów, ekran maestrii, podsumowanie

- **Ekrany świętowania przed podsumowaniem.** Co: zamiast toastu „X unlocked” i pełnoekranowego momentu maestrii w trakcie sesji — po sesji kolejno: ekran odblokowanych żywiołów (jasna scena; karty w gradiencie klejnotu, zawsze pogrupowane po żywiole „Fire ×2”; do 3 w wachlarzu, 4–5 w siatce), potem każde opanowane słowo osobno na nocnej scenie (opalizująca karta z pinyinem, znaczeniem, 5 diamentami i pieczęcią 精; licznik „1 / 3” i „Skip”). Karty wyskakują z dźwiękiem i iskrami; pierwsze tapnięcie kończy animację, drugie przechodzi dalej. Ekran pokazuje się tylko, gdy ma co pokazać. Napisy pod kartami z puli (`cheer`). Dlaczego: każde osiągnięcie świętujemy raz, z pełną oprawą, a mniejsze nagrody przed największą. Pliki: `src/lib/rewards.js` (`revealSteps`, `celebrate`), `src/ui/RevealElements.svelte`, `src/ui/RevealMastery.svelte` (nowe), `src/ui/Practice.svelte`; usunięty `src/ui/Mastery.svelte` i `app.mastery`.
- **Podsumowanie w nowym układzie.** Co: pierścień wyniku z werdyktem (ten sam `verdict` co na ekranie głównym), XP i pasek celu, „Daily goal reached · N-day streak” gdy sesja domknęła cel (zamiast toastu w trakcie sesji), daily badges zebrane w tej sesji, skróty Unlocked (kafelki po żywiole) i Mastered (5 błyszczących po kolei diamentów) — tapnięcie pokazuje ekran jeszcze raz; To review z liczbą pomyłek. Pieczęcie 印 pojawiają się dopiero na podsumowaniu. Pliki: `src/ui/Summary.svelte`, `src/ui/Diamonds.svelte`, `src/ui/BadgeIcon.svelte` (nowe; odznaka wydzielona z `DailyBadges.svelte`), `src/lib/session.js` (`misses`), `src/lib/messages.js` (`cheer`, `unlockedLine`, `masteredLine`, `dotNote` przy odblokowaniu).
- **Kolory i ruch.** `--stage-day` (Pearl biała, Obsidian grafit z poświatą), `--stage-night` i pochodne w `src/styles/colours.css`; `card-pop`, `rise-in`, `--t-reveal` i `@property --score` w `src/styles/motion.css`.
- Testy: `tests/reveal.test.js`. Dokumenty: `docs/koncepcja-projektu.md` (§12, §12.1, nowy §12.2), `docs/STRUKTURA.md`, `docs/DECYZJE.md`, `README.md`.

## 2026-12-16 — 0.5.7: kolory żywiołów jako klejnot, reguła kropek w koncepcji

- **Jedna paleta żywiołów (wariant „Klejnot”).** Co: zamiast dwóch niezależnych palet (nasycone kolory i pastelowe gradienty o innych odcieniach) każdy żywioł ma jeden kolor bazowy i jedną skalę: jasna faseta · baza · głęboki cień · gradient klejnotu. Z niej biorą: kropki pod słowami (gradient z błyskiem), daily badges (bez zmian), paski celności (skala na płasko), krążki na karcie słowa i karty „Unlocked” (gradient klejnotu, biały tekst, bez nakładki color-dodge). Maestria zostaje tęczowa. W Obsidian jasna faseta mniej rozjaśniona (`--gem-light`), żeby biały tekst był czytelny. Dlaczego: ten sam żywioł miał różne odcienie w różnych miejscach (np. ogień: malina w kropce, brzoskwinia → róż na karcie). Pliki: `src/styles/colours.css` (`--{el}-l`, `--{el}-d`, `--{el}`, `--on-gem`, `--gem-light`), `src/styles/holo.css` (`--holo-dodge`), `src/ui/Elements.svelte`, `src/ui/Summary.svelte`, `src/ui/Progress.svelte`.
- **Reguła kropek jako źródło w dokumentach.** Co: koncepcja §8.3 to teraz numerowana reguła (kropka, bez kropki, ostatnia kropka, błąd, odblokowanie, informacja, daily badge, gdzie padają pytania); `applyAnswer`, `dotNote` i `badgesToday` odsyłają do jej punktów. Pliki: `docs/koncepcja-projektu.md`, `src/lib/quiz.js`, `src/lib/messages.js`, `src/lib/game.js`.
- Dokumenty: `docs/koncepcja-projektu.md` (§8.3, §11.2), `docs/DECYZJE.md`.

## 2026-12-16 — 0.5.6: nazwa „daily badges” w całej aplikacji

- **Nazwa.** Co: odznaki dnia na ekranie głównym nazywają się w całej aplikacji **daily badges** (UI, kod, komentarze, dokumenty); na słowie zostają skill (umiejętność, kropki) i element (jej symbol). Dlaczego: jedna nazwa na jedną rzecz — odznaki dnia mylono z żywiołami na słowach. Pliki: `src/ui/DailyBadges.svelte` (wcześniej `DayElements.svelte`), `src/ui/Today.svelte`, `src/lib/game.js` (`badgesToday`, wcześniej `elementsToday`), `src/lib/messages.js` (`badgesLine`, `badgeTip`), `src/ui/Progress.svelte`, `src/styles/icons.js`, `src/styles/colours.css`, `src/styles/index.css`, `tests/stats.test.js`.
- **Teksty:** „X of 5 daily badges collected today”; przy 0: „Each skill you unlock today unlocks its badge — tap one to see how.”; przy 5: „Congratulations! You’ve collected all 5 daily badges today.”; po tapnięciu zdobytej: „Wood represents Meaning. Earned today. Come back tomorrow!”; Progress → All time: „daily badges”. Pliki: `src/lib/messages.js`, `src/ui/Progress.svelte`.
- Dokumenty: `docs/koncepcja-projektu.md` (§6.2 nazwy i kształty odznak, §7 słownik pojęć: skill · element · daily badge · mastery), `docs/DECYZJE.md`, `docs/STRUKTURA.md`, `README.md`.

## 2026-12-16 — 0.5.5: jedna reguła kropek, kolorowy cel dzienny, spójne przyciski, nowe odznaki

- **Kwadrat tygodnia przy celu.** Co: kwadrat dnia robi się holo, gdy cel dzienny jest osiągnięty (wcześniej dopiero przy 2× celu, więc po osiągnięciu celu był ciemnoszary); poniżej celu 3 odcienie tuszu (⅓, ⅔, prawie). Dlaczego: zgłoszony błąd. Pliki: `src/lib/game.js` (`weekDays`), `tests/game.test.js`.
- **Romb celu dziennego w nagłówku** wypełnia się od dołu opalizującym gradientem zamiast szarego tuszu; przy celu cały holo. Pliki: `src/ui/GoalBadge.svelte`.
- **Teksty dziennych odznak:** „X of 5 elements collected today”, „Congratulations! You’ve collected all 5 elements today.”, po tapnięciu „Wood represents Meaning …”. Pliki: `src/lib/messages.js`, `tests/stats.test.js`.
- **Liczba zebranych dziennych odznak** (jedna na dzień i żywioł) w Progress → All time („daily elements”); liczona z momentów odblokowań, więc obejmuje też przeszłość. Pliki: `src/lib/game.js` (`dailyBadges`), `src/ui/Progress.svelte`.
- **Wszystkie przyciski akcji tak samo:** wielkie litery, jeden rozstaw liter i rozmiar (`--btn-track`, `--btn-size`) dla `.btn`, małego `.btn.sm` („Review lesson”) i klawisza akcji klawiatury; etykiety w kodzie zwykłą pisownią. Dlaczego: przyciski miały różne wielkości liter, rozstaw i rozmiar. Pliki: `src/styles/typography.css`, `src/styles/components.css`, `src/ui/LessonCard.svelte`, `src/ui/Today.svelte`, `src/ui/Keyboard.svelte`, `src/ui/Suggestions.svelte`.
- **Jedna reguła kropek żywiołów, wszędzie taka sama:** poprawna odpowiedź bez pomocy dodaje kropkę raz na sesję; ostatnia kropka umiejętności z wpisywaniem wymaga wpisania; błąd zeruje kropki; 3 kropki odblokowują. Pod każdą odpowiedzią informacja, co się stało z kropką i kiedy będzie następna (np. „No dot this time — answers with a hint or on a retry don't count.”). Trener kresek w WRITE daje już tylko XP (wcześniej liczył kropkę raz dziennie i tylko dla słów jednoznakowych — stąd wrażenie chaosu). Pliki: `src/lib/quiz.js` (`applyAnswer`: `ev.why`, `ev.reset`, `ev.s`), `src/lib/messages.js` (`dotNote`), `src/ui/Practice.svelte`, `src/ui/Question.svelte`, `src/ui/Feedback.svelte`, `src/ui/WriteTrainer.svelte`, `tests/quiz.test.js`. Budowanie sesji przeniesione z `quiz.js` do `src/lib/session-build.js` (limit 200 linii).
- **Boks sesji na górze LISTEN i READ** jak „Write from memory” w WRITE: jeden komponent dla trzech zakładek — LISTEN „Listen and recognize” (水 Water), READ „Recognize words” (木 Wood + 金 Metal), z liczbą słów, które mają te żywioły. Pliki: `src/ui/ModeTile.svelte` (nowy), `src/ui/Write.svelte`, `src/ui/Listen.svelte`, `src/ui/Read.svelte`.
- **Odznaki:** 木 liść, 金 chińska moneta z kwadratowym otworem, 土 sześciokątna odznaka (fazowana rama, wpuszczony pierścień, jasny środek); 水 i 火 bez zmian. Szmaragd zachowany jako zapasowa odznaka (`BADGES.emerald`). Pliki: `src/styles/icons.js`.
- Dokumenty: `docs/koncepcja-projektu.md` (§6.7, §8.3, §12.1), `docs/DECYZJE.md`, `docs/STRUKTURA.md`, `docs/LESSONS-LEARNED.md`.

## 2026-12-14 — 0.5.4: żywioły jako odznaki-klejnoty, wersja w logo

- **Kształty żywiołów → odznaki.** Co: zdobyty żywioł to gładka, wektorowa odznaka w kolorze żywiołu — 木 szmaragd · 金 brylant · 水 kropla · 火 płomień · 土 góra ze śniegiem — z fasetami w kilku odcieniach, miękkim światłem u góry i cieniem u dołu (gradienty), białymi błyskami i cienkim obrysem; niezdobyty to sam obrys tej samej odznaki. Mniejsze odstępy (wizualnie ok. 10 px zamiast 20 px). Wszystko rysuje kod, więc jest ostre w każdym rozmiarze i w obu motywach, bez plików graficznych. Trójkąt i kwadrat zastąpione płomieniem i górą, bo kształt ma od razu mówić, jaki to żywioł. Dlaczego: zdobycz ma wyglądać jak nagroda z gry, a nie jak płaska ikona. Pliki: `src/styles/icons.js` (`badge`, `BADGE_DEFS`; wektorowe `el-*` usunięte), `src/ui/DayElements.svelte`, `src/styles/colours.css` (`--gem-ink`, `--gem-glint`), `src/styles/index.css`.
- **Logo „Mandarin v0.5”.** Co: numer w logo bierze się z wersji w `package.json` (główna.poboczna), zamiast wpisanego „v0.1”. Dlaczego: na prośbę; jedno źródło wersji, logo samo się aktualizuje przy 0.6. Plik: `src/App.svelte`.
- Dokumenty: `docs/koncepcja-projektu.md` §6.2, `docs/STRUKTURA.md`, `docs/LESSONS-LEARNED.md`.

## 2026-12-13 — 0.5.3: nowy nagłówek ekranu głównego, „Review lesson”, rdza i pęknięcia na karcie słowa

- **Niebo pory dnia.** Co: gradient nieba za górną częścią ekranu (rano · po południu · wieczorem · noc), słońce albo księżyc z poświatą o **wspólnym środku** (w prototypie były przesunięte), w nocy gwiazdy; nagłówek aplikacji przezroczysty, dopóki ekran jest na górze. Powitanie EN + małe chińskie nad nim (早上好 · 下午好 · 晚上好 · 还没睡？). Dlaczego: pierwsze wrażenie i rytm dnia. Pliki: `src/ui/Today.svelte`, `src/App.svelte`, `src/lib/app.svelte.js` (`sky`), `src/lib/messages.js` (`greeting`), `src/styles/colours.css` (niebo w obu motywach), `src/styles/motion.css` (`twinkle`).
- **5 kształtów żywiołów** (木 prostokąt · 金 koło · 水 kropla · 火 trójkąt · 土 kwadrat): kontur, a kolor, gdy żywioł został dziś odblokowany na dowolnym słowie. Pod nimi komunikat zależny od liczby 0–5 z nazwami brakujących; tapnięcie kształtu wyjaśnia, jak go zdobyć. Zastępuje „X words waiting for review” i linię z liczbą słów. Dlaczego: cel na dziś zamiast licznika, który się nie zmieniał. Pliki: `src/ui/DayElements.svelte` (nowy), `src/lib/game.js` (`elementsToday`), `src/lib/messages.js` (`elementsLine`, `elementTip`), `src/styles/icons.js` (`el-*`), `src/styles/motion.css` (`shape-pop`).
- **Powiadomienia i przyciski.** Wynik ostatniej sesji widać do końca dnia; zachęta do konta dopiero po `NUDGE_AFTER_DAYS` dniach nauki i z serią dni w treści. Przyciski w jednym rzędzie: **REVIEW NOW** + mały okrągły **Custom session** (nowa ikona `custom`, inna niż ustawienia). Pliki: `src/ui/Today.svelte`, `src/ui/Lessons.svelte`, `src/lib/game.js` (`nudgeDue`), `src/lib/messages.js` (`nudge`), `src/styles/icons.js`.
- **„Review lesson” w rozwiniętej karcie lekcji:** stopka pod słowami — liczba słów i powtórek z lewej, mały przycisk z prawej; w szczegółach „Review this lesson”. Pliki: `src/ui/LessonCard.svelte`.
- **Płynny poziomy scroll słów w górnej lekcji.** Co: ramka słowa z maestrią nie animuje się już w kółko (animowany gradient przerysowywał się co klatkę), błysk diamentów to nakładka zmieniająca tylko przezroczystość, a karta zaczyna „wciskać się” przy przytrzymaniu dopiero po 150 ms (przesunięcie palcem anuluje wcześniej). Dlaczego: na iPhonie tylko górna lekcja (ze słowami z maestrią) przewijała się z zacięciami. Pliki: `src/styles/holo.css`, `src/ui/Elements.svelte`, `src/styles/motion.css` (`glint`), `src/lib/press.js`, `src/lib/lessons.js` (`feedbackAfter`).
- **Karta słowa.** Odblokowany żywioł: znak pogrubiony i nad warstwami holo (wcześniej przykryty i przygaszony). Rdza: patyna z kolorem żywiołu (`--rust-tint`) zamiast szarości, pęknięcie przez krążek, a przy zardzewiałej maestrii także przez pieczęć 精; „review now” w kolorze ostrzeżenia. Pliki: `src/ui/Elements.svelte`, `src/ui/WordCard.svelte`, `src/styles/holo.css` (`.matte` bez przezroczystości), `src/styles/icons.js` (`crack`), `src/styles/motion.css` (`crack-in`), `src/styles/colours.css`.
- Dokumenty: `docs/koncepcja-projektu.md` §6.2 i §11, `docs/DECYZJE.md`, `docs/STRUKTURA.md`, `docs/pomysly-na-pozniej.md` (sekcja C: „żyjący” komunikat), `docs/LESSONS-LEARNED.md`. Testy: `tests/stats.test.js`.

## 2026-12-13 — dokumentacja: prototypy poza wszystkimi spisami

- **Prototypy nie są częścią produktu.** Co: wiersz z plikami `prototypes/` usunięty z mapy plików, nazwy prototypów usunięte z Roadmapy i pomysłów; nowa reguła `npm run check` blokuje nazwę pliku z `prototypes/` w dokumentach (mapa już ich nie wymaga). Dlaczego: prototypy to pomysły i propozycje — spisy opisują tylko to, co weszło do aplikacji. Pliki: `scripts/check/docs.js`, `README.md` (§5, Roadmap), `docs/STRUKTURA.md`, `docs/pomysly-na-pozniej.md`, `docs/DECYZJE.md`.

## 2026-12-13 — 0.5.2: import ze zdjęć na PaddleOCR, strony „Key Vocabulary” z PDF, ekran przeglądu

- **Silnik OCR: PaddleOCR (PP-OCRv6 tiny) zamiast Tesseract.** Co: `src/lib/import.js` czyta zdjęcie przez `ppu-paddle-ocr` + `onnxruntime-web` (wersja tylko-wasm, 15 MB zamiast 30 MB); modele (6 MB) w `public/ocr/`, runtime w `dist/assets/` — wszystko z naszego serwera, nie z CDN; po pierwszym imporcie działa offline (cache `import`). Tesseract usunięty z projektu. Dlaczego: pomiar na 4 stronach podręcznika — Tesseract 17/26 słów, PaddleOCR 71/71 wierszy (wszystkie hanzi odczytane bezbłędnie, ok. 1 s na stronę). Pliki: `src/lib/import.js`, `public/ocr/*`, `vite.config.js` (alias `onnxruntime-web` → `/wasm`, osobny chunk `ocr-*`, cache), `public/.htaccess` (`.wasm`), `package.json`.
- **Nowe dopasowanie wierszy.** Co: wiersz = hanzi + pinyin nad nim + angielski po prawej aż do następnej kolumny (także w 2 liniach); etykiety n./v./adj. pomijane; „…” łączy frazę (和…比); kolejność z książki (kolumna po kolumnie); pojedynczy znak z tłumaczeniem lub pinyinem jest zaznaczony, bez nich pomijany; małe zdjęcia są powiększane przed OCR. Dlaczego: angielski z drugiej kolumny wpadał do pierwszej, „n.” zamieniało się w 队. Pliki: `src/lib/import.js`, `tests/import.test.js` (prawdziwy wynik OCR strony jako test).
- **PDF: tylko strony „Key Vocabulary”, bez „Study Boost”.** Co: cały podręcznik może być jednym plikiem; czytane są strony z nagłówkiem „Key Vocabulary”, a na nich tekst powyżej „Study Boost”. Skan bez tekstu przechodzi przez OCR. Dlaczego: podręcznik ma 163 strony, a słówka tylko na niektórych. Plik: `src/lib/import.js`.
- **Ekran przeglądu.** Co: „N words found · X to check”, sekcje **To check** (niepewne / spoza słownika: Combine z częściami, podobne słowa tylko gdy angielski się zgadza, Search → pinyin w zakładce Type) i **Ready**, przycisk „Add N words” przyklejony na dole. Lista zostaje przy przechodzeniu do Combine/Search i z powrotem. Dlaczego: żaden wiersz nie może zniknąć bez śladu; poprawka jednym tapnięciem. Pliki: `src/ui/ImportWords.svelte`, `src/ui/AddWords.svelte`, `src/ui/PinyinInput.svelte` (`start`), `src/styles/icons.js` (`search`).
- Wynik na przykładach: `example.png` 26/26, `example-2.png` 12/12, `example-4.pdf` 17/17 — od razu zaznaczone; `example-3.png` 13/16 od razu + 3 frazy spoza słownika (天阴, 天晴, 和…比) przez Combine. Błędnie zaznaczonych: 0.
- Dokumenty: `README.md` (źródła danych), `docs/koncepcja-projektu.md` §6.3, `docs/DECYZJE.md`, `docs/STRUKTURA.md`, `docs/LESSONS-LEARNED.md` (23, 25, 28), `docs/pomysly-na-pozniej.md` (punkt „Import” zrobiony), `.claude/launch.json` (podgląd builda).

## 2026-12-13 — 0.5.1: gwiazdka zamiast „Active”, krótsze przytrzymanie, bez numerów

- Aktywna lekcja: czerwona gwiazdka przed tytułem zamiast kropki z napisem „ACTIVE”; w trybie zmiany kolejności gwiazdka (pusta / wypełniona) zamiast kółka. Dlaczego: minimalistyczne i od razu zrozumiałe. Pliki: `src/ui/LessonCard.svelte`, `src/ui/LessonReorder.svelte`, `src/styles/icons.js` (`star`, `star-on`).
- Przytrzymanie: 0,8 s zamiast 2 s (`LESSON_LIST.holdMs`). Dlaczego: 2 s to za długo; iOS używa ok. 0,5 s. Plik: `src/lib/lessons.js`.
- Numery lekcji (01, 02…) usunięte z listy i z trybu zmiany kolejności — niepotrzebne. Pliki: `src/ui/Lessons.svelte`, `src/ui/LessonCard.svelte`, `src/ui/LessonReorder.svelte`.
- Dokumenty: `docs/koncepcja-projektu.md` §6.2, `docs/DECYZJE.md`, `README.md` (bez wzmianki o 0.5 w Roadmapie), `package.json`.

## 2026-12-13 — 0.5.0: aktywna lekcja, zmiana kolejności, czytelna lista lekcji (Roadmap #1)

**Co → na co → dlaczego.** Ekran główny pokazywał wszystkie lekcje jedna pod drugą, każdą z chipami słów; przy 20–50 lekcjach lista była nieczytelna, a bieżąca lekcja ginęła.
- **Aktywna lekcja:** zawsze na górze, rozwinięta, z czerwonym znacznikiem „● Active”. Domyślnie najnowsza; nowa lekcja trafia na górę i staje się aktywna.
- **Lista:** pod aktywną 3 lekcje zwinięte (numer, tytuł, procent, pasek, strzałka rozwijania), reszta za „Show all lessons (N more)”. Karta ma 3 poziomy: zwinięta → chipy → szczegóły.
- **Tryb zmiany kolejności:** przytrzymanie lekcji przez 2 s (podczas trzymania karta lekko się zapada, a wzdłuż dołu rośnie czerwona linia; ruch palca = przewijanie, anuluje) albo „Reorder lessons” w menu. W trybie: nagłówek z instrukcją, lekcje lekko się kołyszą (jak na iOS), uchwyt ≡ do przeciągania (lista sama się przewija przy krawędzi), kółko wybiera aktywną lekcję (tylko jedną), na dole „Cancel” i „Save order” zasłaniające zakładki. Nic się nie zapisuje przed „Save order”.
- **Dane:** `db.layout = { order, active, t }`, łączone przy synchronizacji (nowsze wygrywa); stare zapisy bez `layout` działają (lekcje w dotychczasowej kolejności, nowe na górze).

**Sprawdzone:** testy 89/89 (nowe: kolejność, aktywna, podział listy, `move`, synchronizacja `layout`), check, build; w przeglądarce 375×812 z 11 lekcjami: aktywna + 3 zwinięte + „Show all (7 more)”, rozwijanie, przytrzymanie (przewinięcie anuluje, 2 s otwiera tryb), przeciąganie myszą (Class 25 z 03 na 06), wybór aktywnej, zapis i widok po zapisie, nowa lekcja na górze jako aktywna, oba motywy. Nie sprawdzone na iPhonie: przytrzymanie i przeciąganie palcem.

**Pliki:** nowe `src/lib/lessons.js`, `src/lib/press.js`, `src/ui/LessonCard.svelte`, `src/ui/LessonReorder.svelte`, `tests/lessons.test.js`; zmienione `src/ui/Lessons.svelte`, `src/lib/store.svelte.js`, `src/lib/merge.js`, `src/styles/motion.css` (`jiggle`), `src/styles/icons.js` (`grip`), `tests/merge.test.js`, `README.md`, `docs/koncepcja-projektu.md`, `docs/DECYZJE.md`, `docs/STRUKTURA.md`, `docs/pomysly-na-pozniej.md`, `docs/AUDYT.md`, `docs/LESSONS-LEARNED.md`, `package.json`.

## 2026-12-13 — 0.4.5: cała warstwa wizualna w `src/styles/`, nowe reguły check

**Co → na co → dlaczego.** Wygląd był rozłożony na 4 pliki w 2 folderach (`src/theme.css`, `src/motion.css`, `src/lib/motion.js`, `src/lib/icons.js`). Teraz jest jeden folder ze spisem treści, który schodzi od obszaru do pojedynczego pliku, tak jak reszta projektu (prośba użytkownika: kategoria → podkategoria → plik).
- `src/styles/index.css`: spis treści, importuje pliki w kolejności; jedyny import stylów w `src/main.js`.
- `theme.css` podzielony na `colours.css` (3 bloki: wspólne, Pearl, Obsidian), `typography.css`, `shape.css`, `base.css`, `components.css`, `holo.css`.
- Tempo ruchu przeniesione do CSS (`motion.css`, `--t-*`); `src/styles/motion.js` tylko je odczytuje dla przejść Svelte, więc CSS i JS nie mogą się rozjechać. `applyMotion()` usunięte.
- `icons.js` i `motion.js` przeniesione z `src/lib/` do `src/styles/`; `src/lib/` to teraz tylko logika.
- Promienie zaokrągleń: skala `--r-tiny` … `--r-lg` w `shape.css` zamiast 29 wartości wpisanych w komponentach. Widoczne różnice: wiersze Library 14 → 12 px, kwadraty dni w Progress i klawisze klawiatury 8 → 6 px, karta maestrii 22 → 24 px; paski postępu dostały `--pill` (wygląd bez zmian).
- Baner „Create an account”: zapis daty zamknięcia przeniesiony z `Today.svelte` do `app.svelte.js` (`dismissNudge`), bo ekrany nie dotykają `localStorage`.
- `scripts/check.js` podzielony na reguły w `scripts/check/` (`style.js`, `code.js`, `docs.js`, `util.js`). Nowe reguły: `themes` (Pearl i Obsidian ustawiają te same zmienne), `shape` (promienie tylko z `shape.css`), `styles` (CSS tylko w `src/styles/`, każdy plik wpisany w `index.css`), `platform` (wibracje, dźwięki efektów, nagrania, aktualizacje i sieć mają po jednym pliku; ekrany bez `localStorage`).
- README §3: tabela źródeł prawdy podzielona na obszary (Wygląd, Nauka, Gamifikacja, Treści, Dane użytkownika i serwer, Platforma, Dokumentacja); wierszy bez strażnika jest 5 zamiast 7, „przegląd” 4 zamiast 7, a reguł `check` 23 wiersze zamiast 13.

**Sprawdzone:** check (także celowe naruszenia każdej nowej reguły), testy 80/80, build; w przeglądarce porównanie stylów obliczonych każdego elementu przed i po na 7 ekranach w obu motywach: kolory, fonty, cienie, animacje i czasy przejść identyczne, różnią się tylko opisane promienie.

**Pliki:** `src/styles/*` (nowe i przeniesione), `src/main.js`, `src/lib/app.svelte.js`, `src/lib/fx.js`, 18 komponentów w `src/ui/` (promienie, importy), `src/ui/Today.svelte`, `scripts/check.js`, `scripts/check/*`, `README.md`, `docs/STRUKTURA.md`, `docs/koncepcja-projektu.md`, `docs/DECYZJE.md`, `docs/LESSONS-LEARNED.md`, prototypy (ścieżka w komentarzu), `package.json`.

## 2026-12-13 — dokumentacja: Roadmap z opisami, linki, LESSONS-LEARNED jako lista wniosków

- Roadmap w README: trzecia kolumna „O co chodzi” (jedno zdanie na kamień milowy). `check` porównuje tylko nazwy kamieni z nagłówkami w pomysłach. Pliki: `README.md`, `scripts/check.js`.
- Pomysły na później: z tabeli usunięte dwa tematy, które są już w Roadmapie (0.9, 0.10); doszedł znany błąd brzegowy (biblioteka z 1 słowem), przeniesiony z LESSONS-LEARNED. Plik: `docs/pomysly-na-pozniej.md`.
- README → Dokumenty: nazwy plików są linkami; `check` sprawdza, czy linki w dokumentach prowadzą do istniejących plików. Pliki: `README.md`, `scripts/check.js`.
- DECYZJE: wartości z kodu zastąpione nazwami stałych (`STREAK_TO_UNLOCK`, `WRITE_MISTAKE_SHARE`, `SEALS`), doprecyzowana klawiatura, nowa decyzja o zgłoszeniach. Plik: `docs/DECYZJE.md`.
- LESSONS-LEARNED: ok. 90 wpisów w porządku dat → 40 zasad w jednej numerowanej liście, od najważniejszych (proces, telefon, nauka, dane, wygląd, Svelte); szczegóły napraw zostają w CHANGELOG. Nowa zasada dopisywania i reguła `logs` (data „Ostatnia aktualizacja”). Pliki: `docs/LESSONS-LEARNED.md`, `README.md` §4, `docs/STRUKTURA.md`, `scripts/check.js`.

## 2026-12-13 — 0.4.4: audyt zgodności, jedno źródło dla ustawień, trybów, nagród i ruchu, Roadmap

Pełna lista znalezisk i ocena: `docs/AUDYT.md` (Audyt 1).

### README i dokumentacja
- Opis aplikacji: suchy opis techniczny → opis „dla kogo i jak” (wariant B). Plik: `README.md`.
- Nowa sekcja **Roadmap** (0.5–0.12, w tym #8 Onboarding) nad „1. Dokumenty”; szczegóły kamieni na górze `docs/pomysly-na-pozniej.md`, a `check` pilnuje, żeby obie listy się zgadzały. Pliki: `README.md`, `docs/pomysly-na-pozniej.md`, `scripts/check.js`.
- Nowy `docs/AUDYT.md`: audyty trzech zasad z oceną; audyt przed każdym kamieniem milowym (README §4).
- Koncepcja nie powtarza już wartości ani tekstów z kodu (opcje, progi, czasy, „+1 XP”, „60 s”, pełne komunikaty) → opisuje zamysł i wskazuje stałą lub plik; naprawiony odnośnik do README i kolejność listy w §6.2. Plik: `docs/koncepcja-projektu.md`.
- README §3: usunięte „mrożenie”, nowe wiersze (ruch, nagrody, ustawienia, tryby, klucze `localStorage`, dzień kalendarzowy); DECYZJE: poprawiony wiersz o serii + nowa decyzja; STRUKTURA: `theme.css` we właściwej sekcji, nowe pliki; DEPLOY.local: jedna procedura aktualizacji + tabela kroków jednorazowych.

### Jedno źródło w kodzie
- Ustawienia: wartość domyślna celu wpisana w 7 miejscach, opcje długości w 2 → `OPTIONS` i `DEFAULT_SETTINGS` (z uzupełnianiem braków przy wczytaniu i synchronizacji). Pliki: `src/lib/store.svelte.js`, `src/lib/game.js`, `src/ui/Settings.svelte`, `src/ui/Modes.svelte`, `src/ui/GoalBadge.svelte`, `src/ui/Progress.svelte`, `src/ui/Summary.svelte`, `src/ui/Practice.svelte`.
- Tryby nauki: opis w `Modes.svelte`, nazwy w `Today.svelte`, umiejętności w `quiz.js` → jeden `MODES` w `src/lib/quiz.js`.
- Nagrody: toasty celu i odblokowania w 3 widokach, każdy inny → `src/lib/rewards.js` (nowy). Przy okazji: WRITE pokazuje moment maestrii i wibruje przy odblokowaniu, READ i Drills pokazują osiągnięty cel dzienny. Pliki: `src/ui/Practice.svelte`, `src/ui/WriteTrainer.svelte`, `src/ui/Drill.svelte`, `src/ui/TextQuiz.svelte`, `src/lib/store.svelte.js` (`textDone` zwraca `{ goal }`), `src/lib/game.js` (`TRAINER_XP`).
- Ruch: 11 animacji w 8 komponentach i czasy w 21 → `src/lib/motion.js` (tempo, krzywa; nowy) i `src/motion.css` (wszystkie `@keyframes`; nowy). Czasy ujednolicone do 4 poziomów (150 / 250 / 400 / 700 ms). Pliki: `src/main.js`, `src/theme.css`, `src/App.svelte` i 22 komponenty w `src/ui/`.
- Drobniejsze: klucze `localStorage` (`STORAGE`), `DAY` i `dayKey`, tony (`TONES` w `pinyin.js`), pipsy z `STREAK_TO_UNLOCK`, Drills w LISTEN (`listen: true` w `drills.js`), tempo Slow i autoodtwarzanie (`SLOW`, `playSoon` w `audio.js`), długości „Practice this word” i powtórki (`session.js`), nazwa i kolor Earth z `SKILL.writing`. Drills z LISTEN mają teraz ustawioną długość sesji zamiast stałych 10 (`startDrill`), a powtórka błędów po sesji używa wybranych rodzajów pytań.
- Logika z widoków: siła słowa, „do powtórki” i procent znanych słów tekstu → `src/lib/stats.js` z testami. Pliki: `src/ui/Library.svelte`, `src/ui/Read.svelte`, `tests/stats.test.js`, `tests/quiz.test.js`.

### Strażnicy
- `npm run check`: nowe reguły `settings`, `motion`, `rewards`, `elements`, `roadmap`; `constants` sprawdza też komponenty i klucz dnia; `logs` obejmuje `docs/AUDYT.md`. Plik: `scripts/check.js`.

- Wersja 0.4.4. Na serwerze zmienia się tylko `dist/` (`api/` bez zmian).

## 2026-12-12 — 0.4.3: poprawki z testów na iPhonie, Custom session, 2 nowe prototypy

### Dotyk i formularze
- Na iPhonie przewijanie ekranu głównego często otwierało lekcję lub kartę słowa, a przycisk „Add lesson” w arkuszu nic nie robił (działał tylko Enter) → niewidoczne przełączniki haptyczne są tylko w ekranach nauki, a tap przekazywany do przycisku tylko wtedy, gdy palec się nie przesunął. Plik: `src/lib/haptics.js`.

### Nauka
- Po poprawnej odpowiedzi aplikacja sama przechodziła dalej po ok. 1 s → przycisk **Next** (po błędnej dalej Continue). Po odpowiedzi stuknięcie w inną opcję pokazuje, czym ona jest (hanzi, pinyin, znaczenie). Panel wyniku pojawia się od razu, bez przerwy przed nim. Pliki: `src/ui/Feedback.svelte`, `src/ui/Question.svelte`.
- Hint w „What did you hear?” pokazywał gotowy pinyin → stopniowo: najpierw znaczenie, potem („More”) pinyin litera po literze, bez tonów. Plik: `src/ui/Question.svelte`.
- Klawiatura systemowa przewijała pole na samą górę (pytanie znikało, Check przy krawędzi ekranu) → przewija tylko tyle, żeby pole i podpowiedzi zmieściły się nad klawiaturą. Plik: `src/ui/PinyinInput.svelte`.
- Własna klawiatura: kursor przed placeholderem, gdy pole jest puste (był za nim). Placeholdery bez cyfr („Type pinyin, then tap the tone”), bo ta klawiatura nie ma cyfr. Pliki: `src/ui/PinyinInput.svelte`, `src/ui/Question.svelte`, `src/ui/DrillDictation.svelte`.

### Ekran główny i Custom session
- „PRACTICE NOW” / „LEARNING MODES” → **QUICK START** / **CUSTOM SESSION**. W Custom session Smart Mix rozwija listę 5 rodzajów pytań do odznaczenia (ostatniego nie da się odznaczyć). Wybór jest zapamiętany i używa go też Quick start. Pliki: `src/ui/Lessons.svelte`, `src/ui/Modes.svelte`, `src/App.svelte`, `src/lib/app.svelte.js` (`startPractice({ only })`), `src/lib/quiz.js` (`modeSkills`), `src/lib/session.js`, `src/lib/store.svelte.js` (`mixSkills`), `tests/quiz.test.js`.
- Boks po sesji przy 15/15 mówił „Almost flawless” → wszystkie teksty ekranu głównego w jednym pliku `src/lib/messages.js`: 16 wariantów w 5 przedziałach wyniku (15/15 = „Flawless”, „Perfect round”…), wariant zmienia się z sesji na sesję. Pliki: `src/lib/messages.js` (nowy), `src/lib/stats.js`, `src/ui/Today.svelte`, `tests/stats.test.js`.

### WRITE i pisanie
- Trainer: po „Next character” nic się nie zmieniało → widok trenera jest tworzony od nowa dla każdego znaku. Poprawne napisanie z pamięci daje teraz +1 XP i liczy się jako odpowiedź Writing dla słów jednoznakowych (może odblokować 土 Earth). Pliki: `src/ui/Write.svelte`, `src/ui/WriteTrainer.svelte`.
- Pisanie trudnych znaków było za surowe (3 pomyłki = niezaliczone) → znak zaliczony przy pomyłkach na najwyżej połowie kresek (min. 2), łagodniejsze dopasowanie kreski; pod polem licznik „Slips 1 / 4”. Pliki: `src/lib/quiz.js` (`writeAllowance`), `src/ui/WriteChars.svelte`.

### Usunięte
- Mrożenie serii („Freeze streak”): opuszczony dzień kończy serię. Progress → „This week” pokazuje tylko 7 dni i celność umiejętności (bez XP, słów, żywiołów, maestrii; te są w „All time”). Pliki: `src/lib/game.js` (`goalStreak`, `weekAccuracy`), `src/ui/Progress.svelte`, `src/lib/icons.js`, `tests/game.test.js`.
- Karta słowa: bez „Sentences: Tatoeba…” i bez „In: …”. Pliki: `src/ui/WordExtras.svelte`, `src/ui/WordCard.svelte`.
- Report a problem: „Audio” rozdzielone na **No audio** i **Wrong audio**. Pliki: `src/lib/report.js`, `api/api.php` (trzeba wgrać ponownie).

### Prototypy
- `prototypes/home-screen.html` i `prototypes/po-lekcji-2.html`: po 5 wariantów ekranu głównego i ekranu po lekcji (od najbliższego obecnemu do najbardziej odmiennego).

- Dokumentacja: koncepcja §6.2, §6.5, §6.6, §6.7.2, §6.8, §8, §12; DECYZJE; README (teksty ekranu głównego); STRUKTURA. Wersja 0.4.3.

## 2026-12-12 — 0.4.2: przycisk aktualizacji aplikacji

- Zainstalowana aplikacja na iPhonie nie pokazywała nowej wersji po wgraniu plików (iOS wznawia PWA z pamięci, a nowy service worker czekał na zamknięcie wszystkich okien) → aplikacja sprawdza aktualizację przy każdym powrocie na ekran i co 30 min; gdy nowa wersja jest pobrana: **czerwona kropka na ikonie ustawień** i u góry Settings „New version available · **Update now**” (instaluje i przeładowuje). Na dole Settings numer wersji. Bez automatycznego przeładowania, bo przerwałoby sesję.
- Pliki: `src/lib/update.js` (nowy), `vite.config.js` (`registerType: 'prompt'`, własna rejestracja, `__APP_VERSION__`), `src/main.js`, `src/lib/app.svelte.js` (`update`), `src/App.svelte` (kropka), `src/ui/Settings.svelte`, dokumentacja (README, STRUKTURA, koncepcja §6.9, DECYZJE).
- Wersja 0.4.2.

## 2026-12-11 — 0.4.1: odznaka celu, tydzień w Progress, poprawki ćwiczeń, porządek w dokumentacji

### Nagłówek i Progress
- Pierścień celu + płomień z liczbą dni w nagłówku → **odznaka-klejnot** (romb z cienką ramką 1 px), która wypełnia się tuszem od dołu i po osiągnięciu celu staje się holo; seria widoczna tylko w Progress. Dlaczego: nagłówek miał być spokojny, a kółko wyglądało jak spinner, nie jak odznaczenie. Pliki: `src/ui/GoalBadge.svelte` (zastępuje `GoalRing.svelte`), `src/App.svelte`.
- Heatmapa 12 tygodni → **ten tydzień** (pon–niedz, od poniedziałku od zera): 7 kwadratów, XP, nowe słowa, żywioły, maestrie i celność tylko z tego tygodnia; sekcja **All time** z XP, słowami nauczonymi, żywiołami i maestriami. Dlaczego: co tydzień nowy start motywuje bardziej. Pliki: `src/lib/game.js` (`weekStart`, `weekDays`, `weekStats` zamiast `heatmap`), `src/lib/store.svelte.js` (dzienne liczniki `ok_<umiejętność>` / `bad_<umiejętność>`), `src/ui/Progress.svelte`, `tests/game.test.js`.
- Paski celności: pastelowy gradient żywiołu (przy Pinyin szary z jasnymi plamami) → równe przejście nasyconego koloru żywiołu. Plik: `src/ui/Progress.svelte`.

### Poprawki
- Toast „X unlocked” na tle holo miał biały tekst → czarny tekst i znak (`--on-holo`). Plik: `src/App.svelte`.
- Boks „Last session” bez zielonego paska z lewej. Pliki: `src/ui/Notice.svelte`, `src/ui/Today.svelte`.
- Dictation i Tones: ikony głośnika i żółwia wyśrodkowane w kółkach. Pliki: `src/ui/DrillDictation.svelte`, `src/ui/DrillTones.svelte`.
- Tones: 5 małych przycisków z konturem → karty jak w `tones.png`: kontur tonu na pięciolinii skali Chao, sylaba z tonem (np. xǐ), „3rd · 第三声”, skróty 1–5 na klawiaturze; ton neutralny jako szeroka karta. Pliki: `src/ui/DrillTones.svelte`, `src/lib/icons.js` (`staff`, nowe `tone1`–`tone5`).

### Dokumentacja
- `docs/plan-wdrozenia.md` → **`docs/koncepcja-projektu.md`**: tylko stan obowiązujący (bez odrzuconych alternatyw, kolejności wdrożenia i nieaktualnych opisów: 3 zakładki, 4 kropki, emoji, heatmapa); numeracja sekcji zachowana, a kod odwołuje się do niej jako „koncepcja §N”.
- Rejestr decyzji → **`docs/DECYZJE.md`** (tabela z datą i powodem). Mapa plików z README → **`docs/STRUKTURA.md`** (tabele według obszarów). Komendy → **`docs/KOMENDY.md`**.
- README: nowa tabela **źródeł danych i bibliotek** z liczbami zasobów, SoT z osobnymi wierszami dla punktacji, żywiołów, klawiatury, dźwięków i wibracji, krótsze „Jak pilnujemy 100% zgodności”.
- `docs/pomysly-na-pozniej.md`: jedna tabela + 2 rozpisane tematy (audio dla słów dodanych później, teksty przez darmowy model); usunięte wdrożone punkty i inspiracje z HSK.html.
- `scripts/check.js`: mapa plików sprawdzana w `docs/STRUKTURA.md` (także `prototypes/`), ścieżki sprawdzane we wszystkich dokumentach, nowa reguła: odwołanie „koncepcja §N” w kodzie musi prowadzić do istniejącej sekcji.
- Wersja 0.4.1 (`package.json`).

## 2026-12-11 — 0.4.0: klawiatura, iOS, CC-CEDICT, import, gamifikacja, LISTEN, WRITE

### Klawiatura pinyin
- Pasek podpowiedzi raz pod polem, raz „przyklejony” nad klawiaturą systemową (iOS źle raportuje jej wysokość → podpowiedzi lądowały pod klawiaturą), a stuknięcie tonu wywoływało `input.focus()` i klawiatura wyskakiwała ponownie → **dwie klawiatury z automatycznym wyborem** (Settings → Keyboard: Auto / Mandarin / System):
  - **własna klawiatura Mandarin** w zainstalowanej aplikacji: litery, `'`, spacja, kasowanie, klawisz akcji; tony i kandydaci przyklejeni nad klawiszami; obszar przewijania dostaje dolny zapas równy wysokości klawiatury (`--kb-h`), więc Hint i „I don't know” zostają widoczne;
  - **klawiatura systemowa** w przeglądarce: podpowiedzi zawsze tuż pod polem, pole przewija się na górę ekranu, tony i kandydaci nie przenoszą kursora.
- Pliki: `src/lib/keyboard.js` (nowy), `src/ui/Keyboard.svelte` (nowy), `src/ui/Suggestions.svelte` (nowy, wydzielony z PinyinInput), `src/ui/PinyinInput.svelte` (przepisany), `src/ui/Settings.svelte`, `src/lib/store.svelte.js` (`keyboard: 'auto'`), `src/ui/Practice.svelte`, `src/ui/Sheet.svelte`, `src/lib/icons.js` (`erase`), `tests/keyboard.test.js` (nowy).

### Dźwięk i wibracje na iOS
- Efekty nie grały na iPhonie (Web Audio wyciszane przez tryb cichy i wstrzymywane w tle) → odblokowanie przy każdym dotknięciu + `navigator.audioSession.type = 'playback'`.
- Brak wibracji (`navigator.vibrate` nie istnieje w Safari) → **niewidoczny natywny przełącznik w każdym przycisku**, który iOS „tyka” przy prawdziwym stuknięciu. Ograniczenie iOS 26.5+: jedno tyknięcie na stuknięcie, bez wzorów i bez opóźnionych wibracji. Android bez zmian (wzory).
- Pliki: `src/lib/haptics.js` (nowy), `src/lib/fx.js` (`primeSfx`), `src/lib/audio.js`, `src/main.js`, `src/App.svelte`, `src/theme.css` (`.hx`).

### Słownik CC-CEDICT, Combine words, import ze zdjęcia/PDF, zgłoszenia
- **Słownik:** dotąd tylko lista HSK (ok. 12 tys. słów), więc słowa z zajęć jak 流鼻涕 czy 吃药 nie istniały → **HSK + CC-CEDICT** (ok. 117 tys. słów). HSK (`dict.json`) ładuje się od razu, reszta (`dict-more.json`, ok. 4 MB po kompresji) w tle po starcie. Kolejność wyników: częstość z listy jieba; przy tych samych znakach najpierw wymowa z większą liczbą znaczeń (单子 dān zi „list” przed dān zǐ „only son”).
- **Klasyfikatory** z CC-CEDICT („CL:”) zapisane przy słowach (`c`), np. 书 → 本, 册, 部.
- **Combine words:** nowa zakładka w Add words. Fraza ze słów słownika (药 + 单子 → 药单子, pinyin automatycznie, znaczenie wpisujesz). Frazy są w stanie użytkownika (`custom`) i synchronizują się.
- **Import:** zakładka w Add words. Zdjęcie lub zrzut → OCR w przeglądarce (tesseract.js), PDF → tekst (pdf.js). Wynik do przejrzenia: pewne słowa zaznaczone, niepewne z alternatywami, nieznane frazy z przyciskiem Combine. Cała logika w `src/lib/import.js`.
- **Report a problem** na karcie słowa (audio / pinyin / znaczenie / inne). Zgłoszenia czekają na urządzeniu i idą do `api.php` → tabela `reports`. Słowo bez nagrania dodane do lekcji zgłasza się samo.
- **Nagrania:** do 4 150 nagrań dochodzi ok. 20 tys. najczęstszych słów CC-CEDICT (głos neuronowy, ok. 230 MB). `scripts/audio-extra.txt` = lista dodatkowych słów do nagrania.
- **Serwer:** `.htaccess` kompresuje JSON (słownik 3× mniejszy w przesyle). Nowa tabela: uruchom `api/update-0.4.0.sql` w phpMyAdmin.
- Pliki: `scripts/cedict.js` (nowy), `scripts/build-data.js`, `scripts/build-word-audio.js`, `scripts/audio-extra.txt` (nowy), `public/data/dict.json`, `public/data/dict-more.json` (nowy), `public/audio/words/`, `src/lib/dict.js` (`loadMore`), `src/lib/import.js` (nowy), `src/lib/report.js` (nowy), `src/lib/store.svelte.js` (`custom`, `addCustom`), `src/lib/merge.js`, `src/lib/app.svelte.js` (`W` szuka też we frazach), `src/lib/audio.js`, `src/lib/sync.js` (`call` eksportowane), `src/lib/icons.js` (`flag`, `file`, `link`), `src/ui/AddWords.svelte`, `src/ui/Combine.svelte`, `src/ui/ImportWords.svelte`, `src/ui/Report.svelte` (nowe), `src/ui/WordCard.svelte`, `src/App.svelte`, `api/api.php`, `api/schema.sql`, `api/update-0.4.0.sql` (nowy), `api/config.example.php` (`admin_key`), `public/.htaccess`, `vite.config.js`, `package.json` (tesseract.js, pdfjs-dist), `tests/import.test.js`, `tests/cedict.test.js` (nowe).

### Nowe teksty READ i karta słowa
- **Teksty READ** były listą prostych zdań bez sensu fabularnego („Ile lat ma twoja córka? 8. A rodzice? W Pekinie.”) → **3 nowe historie ze zwrotem akcji**: „The new classmate” (koleżanka okazuje się nauczycielką), „An old photo” (syn na zdjęciu to tata nauczycielki), „No tea today” (w restauracji nie ma herbaty). Nowe pytania sprawdzają fabułę. Nagrania na nowo, 5 głosów postaci.
- Teksty mają własny plik `src/lib/texts.js` i prostszy zapis (słowa rozdzielone spacjami, pinyin i glosy ze słowniczka w pliku). Brakujące słowo zatrzymuje test.
- **Karta słowa** (Library i ekran główny, nigdy w trakcie nauki): **Measure word** (klasyfikatory), **Characters** (z czego zbudowany jest znak, np. 好 = 女 + 子 „A woman with a son”), **Examples** (do 3 naturalnych zdań z Tatoeba z pinyinem i tłumaczeniem, ok. 20 tys. zdań dla ok. 12 tys. słów). Dane ładują się dopiero po otwarciu karty (`extras.json`, ok. 900 KB po kompresji).
- Pliki: `src/lib/texts.js`, `src/lib/extras.js`, `src/ui/WordExtras.svelte`, `scripts/build-extras.js`, `public/data/extras.json`, `tests/texts.test.js`, `tests/extras.test.js` (nowe), `src/lib/starter.js` (bez tekstów), `src/ui/Reader.svelte`, `src/ui/Read.svelte`, `src/ui/WordCard.svelte`, `scripts/build-tts.js` (głosy Davida i kelnerki), `public/audio/texts/`, `package.json` (`npm run extras`).

### Gamifikacja
- Ekran główny nie pokazywał postępu poza „N-day streak” liczonym z samej aktywności → **pełna gamifikacja** (plan §12.1): XP, cel dzienny 20/50/100 (Settings), pierścień celu i seria w nagłówku, seria z 1 mrożeniem na tydzień, arkusz **Progress** (heatmapa 12 tygodni, liczby, celność każdej umiejętności) i **12 pieczęci 印**. Koniec sesji pokazuje „+N XP” i pasek celu; osiągnięcie celu i nowe pieczęcie dają holo toast z dźwiękiem.
- Stara seria (dni z jakąkolwiek odpowiedzią) usunięta z `stats.js` — jedno źródło: `game.js`.
- Pliki: `src/lib/game.js`, `src/ui/GoalRing.svelte`, `src/ui/Progress.svelte`, `tests/game.test.js` (nowe), `src/lib/store.svelte.js` (`goal`, `seals`, `addXP`, `earnSeals`, znacznik `g`), `src/lib/merge.js` (`seals`), `src/lib/stats.js`, `src/lib/app.svelte.js` (`progress`), `src/lib/icons.js` (`flame`, `snow`), `src/App.svelte`, `src/ui/Today.svelte`, `src/ui/Practice.svelte`, `src/ui/Summary.svelte`, `src/ui/Settings.svelte`, `tests/stats.test.js`.

### Nowe typy ćwiczeń (Drills)
- Nauka miała tylko 4 typy pytań powiązane z żywiołami → **5 ćwiczeń dodatkowych** w LEARNING MODES: Match pairs, Tones (z konturami tonów), Fill the gap (prawdziwe zdania), Build the sentence (kafelki), Speed round (60 s). Dają XP, nie żywioły (plan §6.6.1).
- Przy okazji: pinyin zdań wybiera wymowę z niższego poziomu HSK, a przy remisie tę z większą liczbą znaczeń (给 gěi, 会 huì).
- Pliki: `src/lib/drills.js`, `src/ui/Drill.svelte`, `src/ui/DrillMatch.svelte`, `src/ui/DrillTones.svelte`, `src/ui/DrillOrder.svelte`, `tests/drills.test.js` (nowe), `src/ui/Modes.svelte`, `src/lib/app.svelte.js` (`drill`), `src/App.svelte`, `src/lib/icons.js` (ikony ćwiczeń i konturów tonów), `src/lib/extras.js`, `tests/extras.test.js`.

### Zakładka LISTEN
- Słuchanie było tylko pytaniem „🔊 → hanzi” → **nowa zakładka 听 LISTEN** (plan §6.7.1): słuchanie pasywne (słowa w pętli, najsłabsze pierwsze), **dyktando** (słowo ze słuchu → pinyin, 2 XP; też w LEARNING MODES), tony i **historie karaoke** (teksty z READ czytane linia po linii z podświetleniem; tryb „tylko uszy”).
- Naprawa: Enter zatwierdzający odpowiedź od razu zamykał panel wyniku, więc przy błędzie nie było widać poprawnej odpowiedzi (dotyczyło też pytań Pinyin na klawiaturze fizycznej).
- Pliki: `src/ui/Listen.svelte`, `src/ui/ListenPassive.svelte`, `src/ui/ListenStory.svelte`, `src/ui/DrillDictation.svelte` (nowe), `src/lib/audio.js` (`onend`, `stopAudio`), `src/lib/drills.js` (`dictation`), `src/lib/icons.js` (`dictation`, `passive`, `play`, `pause`, `skip`), `src/ui/Drill.svelte`, `src/ui/Feedback.svelte`, `src/App.svelte`, `tests/drills.test.js`.

### Zakładka WRITE i żywioł 土 Earth
- Pisanie znaków było tylko animacją w karcie słowa → **5. umiejętność Writing (土 Earth)**: pytanie „znaczenie + pinyin + 🔊 → narysuj”, sprawdzanie kolejności i kierunku kresek (Hanzi Writer quiz), podpowiedź = kontur. Nowy tryb **Write** w LEARNING MODES i w Smart Mix (po Recall).
- **Maestria = 5/5 dla wszystkich słów** (decyzja użytkownika): słowa, które miały 4/4, tracą holo do czasu zdobycia Earth. Pieczęcie zostają.
- **Nowa zakładka 写 WRITE**: sesja „Write from memory” + trener kresek dla każdego znaku z biblioteki (Watch → Trace → From memory, +1 XP).
- Pliki: `src/ui/Write.svelte`, `src/ui/WriteTrainer.svelte`, `src/ui/WriteChars.svelte` (nowe), `src/lib/quiz.js` (`writing` w `SKILLS`, tryb `write`, `WRITE_MAX_MISTAKES`), `src/ui/Question.svelte`, `src/ui/Elements.svelte` (5 odznak), `src/ui/Modes.svelte`, `src/App.svelte` (5 zakładek), `src/lib/icons.js` (`write`), `src/theme.css` (`--earth-c` w ciemnym motywie), `tests/quiz.test.js`, `tests/stats.test.js`.

## 2026-12-11 — 0.3.1: czytelniejsze powitanie

- 7 kropek ostatnich dni obok powitania → **usunięte**. Dlaczego: bez podpisu były nieczytelne i nie wnosiły nic estetycznie.
- Pod powitaniem sama linia „22 new” → **dwie linie**: zaproszenie z następnym krokiem („Ready to learn? Tap Practice now or add a new lesson.”, a gdy czekają powtórki: „4 words waiting for review — tap Practice now.”) oraz postęp „22 new words to learn · 8 already learned” (+ seria od 2 dni). Dlaczego: jedna liczba bez kontekstu nie mówiła, co robić.
- Pliki: `src/ui/Today.svelte`, `src/lib/stats.js` (usunięte `week`), `tests/stats.test.js`, `docs/plan-wdrozenia.md` §6.2 i decyzja 18.

## 2026-12-11 — 0.3.0: ekran główny z celem, audio dla każdego słowa, czystsze definicje

### Ekran główny (LESSONS)
- Suchy ekran bez informacji zwrotnej → **powitanie zależne od pory dnia** (Good morning / afternoon / evening) i linia postępu „4 to review · 3 new · 5-day streak” (gdy nic nie czeka: „All caught up — add words to keep growing.”), obok **7 kropek ostatnich dni**. Dlaczego: po pierwszej lekcji nie było widać różnicy, celu ani następnego kroku.
- Brak podsumowania po powrocie z sesji → **boks „Last session”**: tytuł z wynikiem („Good effort · 8 / 15 correct”) i rekomendacja zależna od wyniku (≥90% wróć jutro, ≥70% jeszcze jedna runda, ≥50% przycisk Fix mistakes, poniżej przycisk Recognize). Zamykany „×”, nadpisywany przez kolejną sesję.
- Baner konta pod przyciskami z „Not now” na zawsze → **boks nad przyciskami z „×”, wraca następnego dnia**. Pokazuje się tylko, gdy nie ma boksu sesji (jeden boks naraz, żeby nie spychać przycisków).
- Nagłówek lekcji „Hello 你好” + pasek z odsetkiem odblokowanych umiejętności → **„01 Hello 你好 …… 41%”** (mały szary numer, procent po prawej) i pasek tej samej wartości. Procent liczy częściowe serie: każda umiejętność = 1 po odblokowaniu, wcześniej seria/3 (Meaning 2/3 + reszta 1/3 → 5/12). Przy 100% pieczęć 精.
- Pliki: `src/lib/stats.js` (nowy), `src/ui/Today.svelte` (nowy), `src/ui/Notice.svelte` (nowy), `src/ui/AccountBanner.svelte` (usunięty), `src/ui/Lessons.svelte`, `src/ui/Practice.svelte` (zapis wyniku), `src/lib/app.svelte.js` (`last`, `setLast`), `tests/stats.test.js` (nowy, 9 testów).

### Pytania
- **Hint w „How is it read?”** odtwarzał dźwięk raz, potem przycisk był wyłączony → po pierwszym użyciu zmienia się w **„Listen again”** i odtwarza za każdym razem. Dlaczego: wyłączenie miało sens dla podpowiedzi tekstowych, nie dla dźwięku. Plik: `src/ui/Question.svelte`.
- **Tony przy wpisaniu całego słowa** (`mifan`): rząd tonów celował w ostatnią sylabę (`fan`), więc trzeba było klikać mi → ton → fan → ton → **rząd sam celuje w pierwszą sylabę bez tonu**: `mifan` → 3 → 4 = `mǐ fàn`. Wybrany ton neutralny pole pokazuje kropką (`ér ·zi`), żeby automatyczne przechodzenie nie zatrzymywało się na nim. Pliki: `src/lib/pinyin.js` (`toneTarget`, `parseInput`, `formatInput`), `src/ui/PinyinInput.svelte`, `tests/pinyin.test.js` (+2 testy).
- **Błędne opcje w Meaning** typu „used in 上声”, „abbr. for 本, Japan” (od razu widać, że są złe) → pomijamy znaczenia opisowe i zawierające hanzi. Pliki: `src/lib/distractors.js`, `tests/quiz.test.js` (+1 test).

### Audio dla każdego słowa
- 4 200 z 11 963 słów słownika (35%) nie miało ani nagrania audio-cmn, ani nagrania sylaby, więc czytał je robotyczny głos systemowy — także słowa dodane do własnych lekcji → **nagrania neuronowe (edge-tts, głos Xiaoxiao) dla wszystkich tych słów**: 4 149 plików (unikalne hanzi), ok. 50 MB w `public/audio/words/`, z cache offline. Kolejność źródeł: audio-cmn → nasze nagranie → sylaba → głos systemu (tylko awaryjnie).
- Znacznik w słowniku: `a: 1` = audio-cmn, `a: 2` = nasze nagranie. Nazwy plików to kody znaków (`7c73-996d.mp3`), bezpieczne dla każdego serwera FTP.
- Pliki: `scripts/build-word-audio.js` (nowy, `npm run word-audio`), `scripts/build-data.js`, `src/lib/dict.js` (`ttsFile`), `src/lib/audio.js`, `vite.config.js` (cache `word-audio`), `package.json`, `public/audio/words/*.mp3` (nowe), `public/data/dict.json`.

### Definicje
- Filtr usuwał tylko znaczenia *zaczynające się* od „Taiwan pr” → **osobny moduł czyszczący**: usuwa wtrącenia o wymowie („(Taiwan pr. [hàn])”, „(colloquial pr. [nèi])”), znaczenia tylko tajwańskie/hongkońskie („(Tw) …”, „(HK, Malaysia, Singapore) …”), odsyłacze („variant of”, „see”, „also pr.”), nazwiska, „(PRC)”, „(Note: …)”. „Used in 咖啡” zostaje tylko, gdy słowo nie ma nic lepszego. Przykład: 和 → „(joining two nouns) and; together with; with”.
- Pliki: `scripts/meanings.js` (nowy), `scripts/build-data.js`, `public/data/dict.json`, `tests/meanings.test.js` (nowy, 4 testy).

### Dokumentacja
- `README.md` (mapa, SoT: czyszczenie definicji, źródła audio, głos słów, liczby postępu, teksty ekranu głównego; komenda `word-audio`), `docs/plan-wdrozenia.md` (§3, §6.2, §6.4, §8.6, §10, §14, decyzje 4, 18, 19), `docs/pomysly-na-pozniej.md` (zdania przykładowe z Tatoeba), wersja w `package.json` 0.1.0 → 0.3.0 (była niezgodna z CHANGELOG).

## 2026-12-11 — 0.2.0: czytelniejsze osiągnięcia, ikony, wpisywanie wielosylabowe, porządek w dokumentacji

### Wygląd osiągnięć
- **Kropki żywiołów**: blade 7 px z rozmytą poświatą → **ostre 9 px „klejnoty”**: nasycony kolor, biały refleks, wyraźny obrys 1,5 px, bez blura. Dlaczego: przy spokojnym, minimalistycznym tle osiągnięcia mają być najbardziej wyrazistym elementem.
- **Słowo z pełną maestrią** (chip na LESSONS, wiersz w lekcji i w LIBRARY): szary box z mglistą ramką → **opalizujące tło + ostra tęczowa ramka 1,5 px** z delikatną poświatą (`.mastered-box`), a 4 kropki zmieniają się w **diamenty** z wędrującym błyskiem (detal „max level” z gier). Zardzewiała maestria: ramka perłowa.
- Odznaki w karcie słowa: dodany wyraźny obrys w kolorze żywiołu, pipsy z mocniejszym obrysem.
- Pliki: `src/theme.css`, `src/ui/Elements.svelte`, `src/ui/Lessons.svelte`, `src/ui/Library.svelte`.

### Ikony
- Emoji (🔊 🐢 💡 ⚙︎ ✕ ＋ … 👁 ← 🔀 🎧 ⌨️ 🩹) → **własna biblioteka liniowych ikon SVG** (siatka 24, kreska 1,75, zaokrąglone końce): settings, close, back, plus, more, check, speaker, slow (żółw), hint, eye, mix, recognize, listen, recall, fix, book, cloud, download, upload. Dlaczego: emoji wyglądały różnie na każdym systemie i nie pasowały do stylu premium.
- **Przyciski audio**: przypadkowe „🔊” + chip „🐢 Slow” → jeden komponent `AudioButtons` w 3 rozmiarach: `lg` (duże koło 96 px + małe koło 48 px w pytaniu słuchania), `md` (jedna kapsuła „Listen | Slow” w karcie słowa), `sm` (dwa okrągłe przyciski w informacji zwrotnej).
- **Nagłówek**: mały znak ⚙︎ → ikona ustawień 24 px w polu 44 px. Szara kropka obok była statusem synchronizacji; teraz pokazuje się **tylko z kontem** jako ikona chmury z kropką stanu (zielona = zsynchronizowane, bursztynowa = trwa, szara = offline).
- Pusta sesja: „✦” → spokojny znak 静 / 空.
- Pliki: `src/lib/icons.js` (nowy), `src/ui/Icon.svelte` (nowy), `src/ui/AudioButtons.svelte` (przepisany), `src/App.svelte`, `Sheet`, `Practice`, `Lessons`, `Modes`, `Reader`, `Question`, `Feedback`, `WordCard`, `AddWords`.

### Wpisywanie pinyinu (pytanie hanzi → pinyin)
- `er` dzielone od razu na dwa pola `e` + `r` → **podział bez wymuszania liczby sylab podczas pisania** (najdłuższe pasujące sylaby; spacja, apostrof i cyfra wyznaczają granicę ręcznie).
- Pole po wyborze tonu nadal pokazywało `erzi` → **pole przepisuje się na `ér zi`**; cyfra po sylabie (`er2`) od razu zamienia się na znak tonu.
- Dwa boksy sylab bez opisu, a „Check” wyglądał jak sprawdzanie jednej sylaby → wiersz **„Tone for: ér · zi”** i przycisk **„Check ér zi”** z całą odpowiedzią.
- Przy sprawdzaniu, gdy liczba sylab się nie zgadza (np. `xian` dla 西安), wpis jest dzielony ponownie z zachowaniem tonów.
- Pliki: `src/lib/pinyin.js` (`parseInput`, `formatInput`, `answerSyllables`), `src/ui/PinyinInput.svelte`, `tests/pinyin.test.js` (+4 testy).

### Dźwięk w READ
- Robotyczny `speechSynthesis` → **gotowe nagrania zdań głosami neuronowymi** (Xiaoxiao dla Anny, Yunxi dla Wang Minga, Yunyang dla nauczyciela Li), 19 plików, 332 KB, z cache offline. Jako zapas: najlepszy dostępny głos systemowy (Premium/Enhanced/Google mają pierwszeństwo).
- Pliki: `scripts/build-tts.js` (nowy, `npm run tts`), `public/audio/texts/*.mp3` (nowe), `src/lib/audio.js` (`playLine`, wybór głosu), `src/ui/Reader.svelte`, `vite.config.js` (cache `text-audio`), `package.json`.

### LIBRARY
- Dodane sortowanie **Strongest first**. Pliki: `src/ui/Library.svelte`.

### Kolory w jednym miejscu
- Kolory wpisane na sztywno w komponentach (`#15161A`, `#3b3d44`, `#E0A84A`, `#C9B8FF`, `rgba(...)`, paleta iskier w `fx.js`) → zmienne w `theme.css` (`--on-holo`, `--on-holo-2`, `--warn`, `--scrim`, `--on-seal`, `--holo-colors`, `--iri-*`, `--diamond*`, `--gem-shine`, `--dot-ring`). Dlaczego: `theme.css` ma być jedynym miejscem z kolorami, a teraz pilnuje tego automat.
- Pliki: `src/theme.css`, `src/lib/fx.js`, `App`, `Mastery`, `Reader`, `Read`, `Summary`, `WordCard`, `Sheet`, `Question`.

### Dokumentacja i strażnik
- Nowe: `README.md` (mapa projektu, rejestr single source of truth, zasady commitów), `docs/CHANGELOG.md`, `docs/LESSONS-LEARNED.md`, `scripts/check.js` (`npm run check`), `.githooks/pre-commit` (włączany przez `npm install`), lokalna `docs/DEPLOY.local.md` (ignorowana przez git).
- `docs/plan-wdrozenia.md`: struktura projektu (§4) i tabele kolorów (§11) zastąpione odnośnikami do README i `theme.css`, żeby wartości nie były zapisane w dwóch miejscach; zaktualizowane §6.4, §6.8, §10, §12; nowe decyzje 15–17.
- `docs/pomysly-na-pozniej.md`: neuronowy TTS dla czytanek oznaczony jako zrobiony.
- `.gitignore`: `*.local.md`, `docs/DEPLOY.local.md`, `.claude/settings.local.json`.
- `prototypes/`: 3 interaktywne prototypy (kolorystyka, gradient iridescent, ekran po lekcji) — każdy w 3 wariantach.

## 2026-12-11 — 0.1.0: pierwsza wersja (MVP)

Stan wyjściowy aplikacji. Szczegółowa specyfikacja: `docs/plan-wdrozenia.md`.

**Technologia:** PWA (Svelte 5 + Vite), działa offline i bez konta. Dane w `localStorage`, opcjonalna synchronizacja z własnym serwerem PHP + MySQL (`api/api.php`).

**Dane:**
- słownik HSK: 11 966 słów (complete-hsk-vocabulary), poziomy HSK 2.0 i 3.0, częstość, do 5 znaczeń;
- nagrania słów i sylab z audio-cmn przez CDN (cache w telefonie po pierwszym odtworzeniu);
- animacje kresek z hanzi-writer-data.

**LESSONS (ekran główny):**
- 3 lekcje startowe (Hello, Family, Food & drink) po 10 słów HSK 1 + własne lekcje;
- dodawanie słów przez wpisywanie pinyinu (`hao` → wybór tonu → 好, inicjały `nh` → 你好);
- karta lekcji z paskiem postępu, chipami słów z kropkami żywiołów, menu (zmiana nazwy, usuwanie słów, usuwanie lekcji).

**Ćwiczenia:**
- 4 umiejętności-żywioły: 木 Meaning, 金 Pinyin, 水 Listening, 火 Recall; odblokowanie = 3 poprawne z rzędu (maks. 1 punkt na sesję, trzeci w pełnej formie), błąd zeruje serię, odblokowane rdzewieje (powtórki Leitnera 1–60 dni);
- sesja o stałej długości, koszyki słów (nowe, słabe, do powtórki, utrwalone), ponowienie błędnego pytania po 3 innych;
- formy pytań: wybór z 4 i wpisywanie (pinyin z tonami, hanzi jak w IME), podpowiedź, „I don't know”, skróty 1–4;
- karta nowego słowa z animacją kresek; informacja zwrotna z porównaniem sylab;
- tryby: Smart Mix, Recognize, Listen, Recall, Fix Mistakes;
- celebracje: dźwięki Web Audio, wibracje, iskry ✦, odblokowanie żywiołu, pełnoekranowy moment maestrii z pieczęcią 精.

**READ:** 3 dialogi z pinyinem nad znakami (`<ruby>`), dymek z pinyinem i znaczeniem po tapnięciu słowa, tłumaczenia linii, czytanie linii na głos, quiz zrozumienia z podpowiedzią linii i pieczęcią 懂.

**LIBRARY:** wyszukiwanie (pinyin, hanzi, inicjały, angielski, filtr tonu), sortowanie (Weakest first, Lesson, HSK, A–Z), filtry (All, Mastered, To review, New), karta słowa z 4 odznakami i terminami powtórek.

**Settings:** tryb ekspert (bez pinyinu), długość sesji, motyw Pearl/Obsidian/Auto, dźwięki, wibracje, tempo głosu, konto (rejestracja/logowanie), eksport/import kopii JSON, licencje, reset postępów.

**Serwer:** `api/api.php` (rejestracja, logowanie, tokeny, stan, limit prób), `api/schema.sql`, `.htaccess` (HTTPS, cache), `scripts/deploy.sh` (FTPS).

**Testy:** 28 testów (pinyin, algorytm sesji, łączenie danych).
