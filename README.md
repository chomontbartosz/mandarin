# Mandarin 中文

Aplikacja dla tych, którzy uczą się z lektorem i chcą powtarzać między zajęciami. Zrób zdjęcie listy słów, a aplikacja zamieni je w lekcję z nagraniami, ćwiczeniami tonów, czytankami i pisaniem znaków. Krótka sesja codziennie, postęp widoczny od pierwszego dnia.

**Ten plik to spis treści projektu:** gdzie co jest opisane, z czego korzystamy, który plik o czym decyduje i co zrobić przed commitem. Gdy dodajesz plik albo zmieniasz jego rolę — najpierw popraw ten plik i [docs/STRUKTURA.md](docs/STRUKTURA.md).

---

## Roadmap

Kolejne kamienie milowe; każdy to jedna wersja. Zrobione znikają stąd (historia: [docs/CHANGELOG.md](docs/CHANGELOG.md)). Szczegóły: [docs/pomysly-na-pozniej.md](docs/pomysly-na-pozniej.md).

| Wersja | Kamień milowy | O co chodzi |
|---|---|---|
| 0.6 | #2: Rebuilding core screens (home, lesson recap) | Nowy układ ekranu głównego i ekranu po lekcji, na podstawie wybranych prototypów. |
| 0.7 | #3: Gamification reinventing (including unlockables) | Nowa gamifikacja z nagrodami do odblokowania, a nie tylko XP i pieczęciami. |
| 0.8 | #4: Solidifying visual identity | Ostateczna kolorystyka, gradient holo, typografia i logo, na podstawie wybranych prototypów. |
| 0.9 | #5: New functionality: generating high-quality audio for custom added words | Naturalne nagrania dla słów dodanych przez użytkownika, których dziś czyta głos systemowy. |
| 0.10 | #6: New functionality: generating high-quality reading stories for custom added lessons | Krótkie historie do READ tworzone ze słów własnej lekcji, bez płatnego modelu językowego. |
| 0.11 | #7: Re-thinking learning experience and content engagement | Przemyślenie całej ścieżki nauki: co sprawia, że chce się wracać i że treści wciągają. |
| 0.12 | #8: Onboarding screen | Pierwsze uruchomienie: krótkie wprowadzenie do żywiołów, lekcji i pierwszej sesji. |

---

## 1. Dokumenty

| Plik | Za co odpowiada |
|---|---|
| [README.md](README.md) | spis treści, źródła danych, single source of truth, zasady commitów (ten plik) |
| [docs/koncepcja-projektu.md](docs/koncepcja-projektu.md) | **co i dlaczego**: cele, ekrany, algorytm nauki, wygląd — stan obowiązujący |
| [docs/DECYZJE.md](docs/DECYZJE.md) | rejestr decyzji z datą i powodem |
| [docs/STRUKTURA.md](docs/STRUKTURA.md) | mapa wszystkich plików pogrupowana według obszarów |
| [docs/KOMENDY.md](docs/KOMENDY.md) | komendy npm (uruchamianie, testy, build, dane, nagrania) |
| [docs/pomysly-na-pozniej.md](docs/pomysly-na-pozniej.md) | backlog |
| [docs/CHANGELOG.md](docs/CHANGELOG.md) | historia zmian: co → na co → dlaczego → pliki (najnowsze na górze) |
| [docs/LESSONS-LEARNED.md](docs/LESSONS-LEARNED.md) | wnioski z błędów jako jedna lista, od najważniejszych |
| [docs/AUDYT.md](docs/AUDYT.md) | audyty zgodności z trzema zasadami (dokumenty, jedno źródło, podział plików) z oceną (najnowsze na górze) |
| `docs/DEPLOY.local.md` | instrukcja wgrania na serwer — **tylko lokalnie**, nie trafia na GitHub |

Zasada: koncepcja opisuje *intencję*, kod przechowuje *wartości*. Jeśli koncepcja i kod sobie przeczą, poprawiamy błędne miejsce i zapisujemy to w CHANGELOG.

---

## 2. Źródła danych i biblioteki

| Zasób | Źródło | Ile | Forma | Licencja |
|---|---|---|---|---|
| Słownik HSK | complete-hsk-vocabulary + częstości jieba | 11 963 słów (HSK 2.0 i 3.0) | `public/data/dict.json` (2,5 MB), ładowany od razu | MIT |
| Słownik pełny | CC-CEDICT (MDBG) | +104 629 słów, razem **116 592**; klasyfikatory dla 1 248 słów | `public/data/dict-more.json` (12 MB), ładowany w tle | CC BY-SA 4.0 |
| Nagrania słów (głos prawdziwy) | audio-cmn | 7 078 słów HSK + 1 679 sylab z tonami | CDN jsDelivr, cache w telefonie | CC BY-SA |
| Nagrania słów (głos neuronowy) | edge-tts (Microsoft) | **23 901 plików** (reszta HSK + 20 000 najczęstszych słów CC-CEDICT) | `public/audio/words/` (281 MB, w repozytorium) | do użytku w projekcie |
| Nagrania zdań READ | edge-tts, osobny głos dla postaci | 29 plików (3 teksty) | `public/audio/texts/` | do użytku w projekcie |
| Zdania przykładowe | Tatoeba | 19 679 zdań dla 12 329 słów | `public/data/extras.json` (2 MB) | CC BY 2.0 FR |
| Budowa znaków | Make Me a Hanzi | 7 120 znaków | `public/data/extras.json` | Arphic / LGPL |
| Kolejność kresek | Hanzi Writer + hanzi-writer-data | ok. 9 500 znaków | biblioteka + CDN, cache w telefonie | MIT / Arphic |
| Import ze zdjęcia / PDF | PaddleOCR (modele PP-OCRv6 tiny przez ppu-paddle-ocr + onnxruntime-web) · pdf.js | 6 905 znaków OCR (pokrywa wszystkie 3 032 znaki HSK) | `public/ocr/` (6 MB) + runtime wasm (15 MB), pobierane przy pierwszym imporcie, potem z pamięci telefonu | Apache 2.0 / MIT |
| Interfejs | Svelte 5, Vite, vite-plugin-pwa · @floating-ui/dom (dymki READ) · canvas-confetti (iskry) | — | `package.json` | MIT / ISC |
| Serwer | własny `api/api.php` (PHP 8 + MySQL) | — | — | — |

Liczby aktualizuje się po `npm run data`, `npm run extras` i `npm run word-audio`. Przy publicznym, komercyjnym wydaniu nagrania edge-tts warto zastąpić płatnym API TTS (`docs/pomysly-na-pozniej.md`).

---

## 3. Single source of truth — gdzie co jest ustalone

Każda kategoria ma **dokładnie jedno** miejsce. Nigdzie indziej jej nie ustawiamy ani nie nadpisujemy. Tabela schodzi od obszaru (nagłówek) do pojedynczego pliku. Kolumna „Strażnik” mówi, co pilnuje wiersza: nazwa reguły `npm run check`, testy, przegląd (człowiek) albo — (nic).

#### Wygląd — spis treści: `src/styles/index.css`

| Kategoria | Jedyne miejsce | Strażnik |
|---|---|---|
| **Kolory**: Pearl / Obsidian, żywioły, holo, maestria, cienie | `src/styles/colours.css` | `colours`, `themes` |
| **Typografia**: fonty, nagłówki, pinyin nad znakami | `src/styles/typography.css` (ładowanie fontów: `index.html`) | `fonts` |
| **Kształty**: promienie zaokrągleń, odstęp bazowy | `src/styles/shape.css` | `shape` |
| **Ruch**: tempo (czasy, krzywa) i animacje (`@keyframes`) | `src/styles/motion.css` (dla JS: `src/styles/motion.js`) | `motion` |
| Reset strony | `src/styles/base.css` | `styles` |
| Wspólne klocki (`.card`, `.btn`, `.chip`, `.field`, `.seal`) | `src/styles/components.css` | `styles` |
| Warstwa osiągnięć (`.holo`, `.mastered-box`, rdza) | `src/styles/holo.css` | `styles` |
| **Ikony** i odznaki (daily badges) | `src/styles/icons.js` (rysują `src/ui/Icon.svelte` i `src/ui/DailyBadges.svelte`) | `icons` |
| Przyciski odtwarzania (Listen / Slow) | `src/ui/AudioButtons.svelte` | przegląd |

#### Nauka

| Kategoria | Jedyne miejsce | Strażnik |
|---|---|---|
| **Umiejętności i żywioły** (nazwy, znaki, kolejność, formy odpowiedzi) | `SKILLS` w `src/lib/quiz.js` | `constants`, `elements` |
| **Stałe algorytmu nauki** (seria, interwały, wagi, tolerancja pisania) | `src/lib/quiz.js` (góra pliku) | `constants` |
| **Tryby nauki** (nazwy, opisy, umiejętności) | `MODES` w `src/lib/quiz.js` | testy |
| Długość sesji „Practice this word” i powtórki błędów | `src/lib/session.js` | `constants` |
| Postęp słowa i lekcji (%), „do powtórki”, siła słowa, % znanych słów tekstu | `src/lib/stats.js` | testy |
| Reguły pinyinu (sylaby, tony i ich nazwy, ocena odpowiedzi) | `src/lib/pinyin.js` | testy |
| **Lista lekcji**: kolejność, aktywna lekcja, ile zwiniętych przed „Show all”, czas przytrzymania | `src/lib/lessons.js` (`LESSON_LIST`; zapis: `db.layout` w `src/lib/store.svelte.js`) | testy |
| **Klawiatura**: wybór (własna / systemowa), układ, działanie klawiszy | `src/lib/keyboard.js` (wygląd: `src/ui/Keyboard.svelte`) | testy |

#### Gamifikacja

| Kategoria | Jedyne miejsce | Strażnik |
|---|---|---|
| **Punktacja**: XP (też bonus trenera kresek), cel, seria, tydzień, pieczęcie 印 | `src/lib/game.js` (widoki: `src/ui/GoalBadge.svelte`, `src/ui/Progress.svelte`) | testy |
| **Nagrody**: kiedy i jak świętujemy (toasty, dźwięk + wibracja, ekrany końca sesji, opóźnienia) | `src/lib/rewards.js` | `rewards` |
| Ćwiczenia dodatkowe (Drills): lista, XP, które są w LISTEN | `src/lib/drills.js` (widoki: `Drill*.svelte` w `src/ui/`) | testy |
| Dzień kalendarzowy (`YYYY-MM-DD`, czas lokalny) | `dayKey` w `src/lib/game.js` | `constants` |

#### Treści

| Kategoria | Jedyne miejsce | Strażnik |
|---|---|---|
| Słownik (źródła, format, klasyfikatory) | `scripts/build-data.js` (+ `scripts/cedict.js`) | testy |
| Czyszczenie definicji | `scripts/meanings.js` | testy |
| Karta słowa: zdania, budowa znaków | dane: `scripts/build-extras.js`; logika: `src/lib/extras.js`; widok: `src/ui/WordExtras.svelte` | testy |
| Import słów ze zdjęcia / PDF (**jeden plik**) | `src/lib/import.js` (widok: `src/ui/ImportWords.svelte`) | testy |
| Własne frazy („Combine”) | `addCustom` w `src/lib/store.svelte.js` | — |
| Lekcje startowe | `src/lib/starter.js` | testy |
| Teksty READ | `src/lib/texts.js` | testy |
| **Teksty ekranu głównego** (powitanie, zaproszenie, boks po sesji, progi rekomendacji) | `src/lib/messages.js` (widok: `src/ui/Today.svelte`) | testy |
| Głosy nagrań (słowa, postacie READ) | `scripts/build-word-audio.js` (`VOICE`), `scripts/build-tts.js` (`VOICES`) | przegląd |

#### Dane użytkownika i serwer

| Kategoria | Jedyne miejsce | Strażnik |
|---|---|---|
| **Ustawienia**: wartości domyślne i opcje (długość sesji, cel dzienny, tempo głosu) | `OPTIONS`, `DEFAULT_SETTINGS` w `src/lib/store.svelte.js` | `settings` |
| Model danych, zapis lokalny, klucze `localStorage` (`STORAGE`) | `src/lib/store.svelte.js` (stan UI: `src/lib/app.svelte.js`) | testy, `platform` |
| Łączenie danych przy synchronizacji | `src/lib/merge.js` | testy |
| Konto i wywołania API | `src/lib/sync.js` | `platform` |
| Zgłoszenia błędów słów | `src/lib/report.js` → `api/api.php` (tabela `reports`) | — |
| API i baza | `api/api.php`, `api/schema.sql` | — |

#### Platforma

| Kategoria | Jedyne miejsce | Strażnik |
|---|---|---|
| Nagrania słów i zdań, głos systemu, tempo Slow, autoodtwarzanie | `src/lib/audio.js`; znacznik `a`: `scripts/build-data.js` | `platform` |
| **Dźwięki efektów**, iskry, śledzenie holo palcem | `src/lib/fx.js` | `platform` |
| **Wibracje** | `src/lib/haptics.js` | `platform` |
| Aktualizacje aplikacji (nowa wersja, przycisk w Settings) | `src/lib/update.js` | `platform` |
| PWA, cache offline | `vite.config.js` | — |
| Nagłówki serwera | `public/.htaccess`, `api/.htaccess` | — |

#### Dokumentacja

| Kategoria | Jedyne miejsce | Strażnik |
|---|---|---|
| Koncepcja, zasady, specyfikacja ekranów | `docs/koncepcja-projektu.md` | przegląd |
| Decyzje i ich powody | `docs/DECYZJE.md` | przegląd |
| Mapa plików | `docs/STRUKTURA.md` | `readme` |
| Roadmap | ta strona; szczegóły: `docs/pomysly-na-pozniej.md` | `roadmap` |
| Historia zmian, wnioski, audyty | `docs/CHANGELOG.md`, `docs/LESSONS-LEARNED.md`, `docs/AUDYT.md` | `logs` |

### Jak pilnujemy 100% zgodności

1. **`npm run check`** — reguły w `scripts/check/`, pogrupowane jak tabela wyżej:
   - **Wygląd** (`style.js`): `colours` (wartości kolorów tylko w `colours.css`), `themes` (Pearl i Obsidian ustawiają te same zmienne), `fonts`, `shape` (promienie tylko z `shape.css`), `motion` (tempo i `@keyframes` tylko w `motion.css`, bez stałych czasów w komponentach), `icons` (bez emoji, SVG tylko w `icons.js`), `styles` (CSS tylko w `src/styles/`, każdy plik wpisany w `index.css`).
   - **Kod** (`code.js`): `constants` (każda stała raz, dzień tylko przez `dayKey`), `settings`, `rewards`, `elements`, `platform` (wibracje, dźwięki efektów, nagrania, aktualizacje i sieć mają po jednym pliku; ekrany nie dotykają `localStorage`), `size` (≤ 200 linii).
   - **Dokumentacja** (`docs.js`): `readme` (każdy plik w `STRUKTURA.md`, ścieżki i linki istnieją, „koncepcja §N” prowadzi do sekcji), `roadmap`, `logs`.
2. **Hook pre-commit** uruchamia check i testy; blokuje commit kodu bez wpisów w CHANGELOG i LESSONS-LEARNED oraz commit sekretów (`secrets`).
3. **Przegląd i audyt** — sprzeczności znaczeniowych skrypt nie wykryje, dlatego dokumenty nie powtarzają wartości ani tekstów z kodu, tylko wskazują plik lub stałą. Przed każdym kamieniem milowym audyt w `docs/AUDYT.md`.

Nowa kategoria = nowy wiersz w tabeli + (jeśli się da) reguła w `scripts/check.js`.

---

## 4. Przed każdym commitem (obowiązkowe)

1. **`docs/CHANGELOG.md`** — wpis na górze: data, tytuł, *co zmienione → na co → dlaczego → które pliki*.
2. **`docs/LESSONS-LEARNED.md`** — nowy błąd: zasada w miejscu odpowiadającym jej wadze albo przykład do istniejącej zasady; zawsze nowa data w „Ostatnia aktualizacja”.
3. **Nowy plik** → wiersz w `docs/STRUKTURA.md`; nowa kategoria → wiersz SoT (§3).
4. **Zmiana zachowania** → odpowiednia sekcja `docs/koncepcja-projektu.md`; nowe ustalenie → `docs/DECYZJE.md`.
5. **`npm run check` i `npm test`** — hook zrobi to sam.
6. **Przed nową wersją z Roadmapy** — audyt w `docs/AUDYT.md`.

## 5. Zasady kodu

- Svelte 5 (runy), JavaScript z JSDoc. Plik źródłowy ≤ 200 linii.
- Logika w `src/lib/` (testowalna, bez UI), widok w `src/ui/`.
- Wygląd tylko przez `src/styles/` (spis: `index.css`) i `Icon`. Żadnych emoji w UI.
- Widok nie liczy i nie ustala wartości: liczby, progi, opcje i teksty osiągnięć bierze z `src/lib/`.
- Eksperymenty wizualne najpierw w `prototypes/` (samodzielne HTML); do aplikacji trafiają po decyzji, przez `src/styles/`.
- Prototypy to pomysły, nie produkt: żaden dokument ich nie wymienia (mapa plików, Roadmap, pomysły, CHANGELOG, DECYZJE). Pilnuje `npm run check`.
