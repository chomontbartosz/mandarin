# Mandarin 中文

Aplikacja dla tych, którzy uczą się z lektorem i chcą powtarzać między zajęciami. Zrób zdjęcie listy słów, a aplikacja zamieni je w lekcję z nagraniami, ćwiczeniami tonów, czytankami i pisaniem znaków. Krótka sesja codziennie, postęp widoczny od pierwszego dnia.

**Ten plik to spis treści projektu:** gdzie co jest opisane, z czego korzystamy, który plik o czym decyduje i co zrobić przed commitem. Gdy dodajesz plik albo zmieniasz jego rolę — najpierw popraw ten plik i [docs/STRUKTURA.md](docs/STRUKTURA.md).

---

## Roadmap

Kolejne kamienie milowe; każdy to jedna wersja. Szczegóły: [docs/pomysly-na-pozniej.md](docs/pomysly-na-pozniej.md).

| Wersja | Kamień milowy |
|---|---|
| 0.5 | #1: Decluttering overwhelming list of classes by showcasing an „active class” |
| 0.6 | #2: Rebuilding core screens (home, lesson recap) |
| 0.7 | #3: Gamification reinventing (including unlockables) |
| 0.8 | #4: Solidifying visual identity |
| 0.9 | #5: New functionality: generating high-quality audio for custom added words |
| 0.10 | #6: New functionality: generating high-quality reading stories for custom added lessons |
| 0.11 | #7: Re-thinking learning experience and content engagement |
| 0.12 | #8: Onboarding |

---

## 1. Dokumenty

| Plik | Za co odpowiada |
|---|---|
| `README.md` | spis treści, źródła danych, single source of truth, zasady commitów (ten plik) |
| `docs/koncepcja-projektu.md` | **co i dlaczego**: cele, ekrany, algorytm nauki, wygląd — stan obowiązujący |
| `docs/DECYZJE.md` | rejestr decyzji z datą i powodem |
| `docs/STRUKTURA.md` | mapa wszystkich plików pogrupowana według obszarów |
| `docs/KOMENDY.md` | komendy npm (uruchamianie, testy, build, dane, nagrania) |
| `docs/pomysly-na-pozniej.md` | backlog |
| `docs/CHANGELOG.md` | historia zmian: co → na co → dlaczego → pliki (najnowsze na górze) |
| `docs/LESSONS-LEARNED.md` | dziennik błędów: objaw → przyczyna → naprawa → wniosek (najnowsze na górze) |
| `docs/AUDYT.md` | audyty zgodności z trzema zasadami (dokumenty, jedno źródło, podział plików) z oceną (najnowsze na górze) |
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
| Import ze zdjęcia / PDF | tesseract.js (OCR `chi_sim` + `eng`) · pdf.js | — | ładowane dopiero przy imporcie | Apache 2.0 |
| Interfejs | Svelte 5, Vite, vite-plugin-pwa · @floating-ui/dom (dymki READ) · canvas-confetti (iskry) | — | `package.json` | MIT / ISC |
| Serwer | własny `api/api.php` (PHP 8 + MySQL) | — | — | — |

Liczby aktualizuje się po `npm run data`, `npm run extras` i `npm run word-audio`. Przy publicznym, komercyjnym wydaniu nagrania edge-tts warto zastąpić płatnym API TTS (`docs/pomysly-na-pozniej.md`).

---

## 3. Single source of truth — gdzie co jest ustalone

Każda kategoria ma **dokładnie jedno** miejsce. Nigdzie indziej jej nie ustawiamy ani nie nadpisujemy. Kolumna „Strażnik” mówi, co tego pilnuje.

| Kategoria | Jedyne miejsce | Strażnik |
|---|---|---|
| Koncepcja, zasady, specyfikacja ekranów | `docs/koncepcja-projektu.md` | przegląd |
| Decyzje i ich powody | `docs/DECYZJE.md` | przegląd |
| **Kolory** (Pearl/Obsidian, holo, żywioły, maestria, cienie) | `src/theme.css` | `colours` |
| **Typografia** | `src/theme.css` (ładowanie fontów: `index.html`) | `fonts` |
| Kształty, promienie, wspólne klasy (`.btn`, `.chip`, `.holo`, `.mastered-box`) | `src/theme.css` | przegląd |
| **Tempo ruchu** (czasy przejść, krzywa, odstęp kolejnych elementów) | `MOTION` w `src/lib/motion.js` (jako `--t-*` w CSS) | `motion` |
| **Animacje** (`@keyframes`) | `src/motion.css` | `motion` |
| **Ikony** | `src/lib/icons.js` (rysuje `src/ui/Icon.svelte`) | `icons` |
| Przyciski odtwarzania (Listen / Slow) | `src/ui/AudioButtons.svelte` | przegląd |
| **Umiejętności i żywioły** (nazwy, znaki, kolejność, formy odpowiedzi) | `SKILLS` w `src/lib/quiz.js` (kolory żywiołów: `src/theme.css`) | `constants` |
| **Stałe algorytmu nauki** (seria, interwały, wagi, tolerancja pisania) | `src/lib/quiz.js` (góra pliku) | `constants` |
| **Tryby nauki** (nazwy, opisy, umiejętności) | `MODES` w `src/lib/quiz.js` | testy |
| Długość sesji „Practice this word” i powtórki błędów | `src/lib/session.js` | `constants` |
| Postęp słowa i lekcji (%), „do powtórki”, siła słowa, % znanych słów tekstu | `src/lib/stats.js` | testy |
| **Punktacja i gamifikacja**: XP (też bonus trenera kresek), seria, tydzień, pieczęcie 印 | `src/lib/game.js` (widoki: `src/ui/GoalBadge.svelte`, `src/ui/Progress.svelte`) | testy |
| **Nagrody**: kiedy i jak świętujemy (toasty osiągnięć, dźwięk + wibracja, moment maestrii, opóźnienia) | `src/lib/rewards.js` | `rewards` |
| **Ustawienia**: wartości domyślne i opcje do wyboru (długość sesji, cel dzienny, tempo głosu) | `OPTIONS`, `DEFAULT_SETTINGS` w `src/lib/store.svelte.js` | `settings` |
| Ćwiczenia dodatkowe (Drills): lista, XP, które są w LISTEN | `src/lib/drills.js` (widoki: `Drill*.svelte` w `src/ui/`) | testy |
| Reguły pinyinu (sylaby, tony i ich nazwy, ocena odpowiedzi) | `src/lib/pinyin.js` | testy |
| **Klawiatura**: wybór (własna / systemowa), układ, działanie klawiszy | `src/lib/keyboard.js` (wygląd: `src/ui/Keyboard.svelte`) | testy |
| **Dźwięki efektów**, iskry, śledzenie holo | `src/lib/fx.js` | przegląd |
| **Wibracje** | `src/lib/haptics.js` | przegląd |
| Źródła audio słów (kolejność), tempo Slow, autoodtwarzanie | `src/lib/audio.js`; znacznik `a`: `scripts/build-data.js` | — |
| Słownik (źródła, format, klasyfikatory) | `scripts/build-data.js` (+ `scripts/cedict.js`) | testy |
| Czyszczenie definicji | `scripts/meanings.js` | testy |
| Karta słowa: zdania, budowa znaków | dane: `scripts/build-extras.js`; logika: `src/lib/extras.js`; widok: `src/ui/WordExtras.svelte` | testy |
| Import słów ze zdjęcia / PDF (**jeden plik**) | `src/lib/import.js` (widok: `src/ui/ImportWords.svelte`) | testy |
| Własne frazy („Combine”) | `addCustom` w `src/lib/store.svelte.js` | — |
| Zgłoszenia błędów słów | `src/lib/report.js` → `api/api.php` (tabela `reports`) | — |
| Głosy nagrań (słowa, postacie READ) | `scripts/build-word-audio.js` (`VOICE`), `scripts/build-tts.js` (`VOICES`) | przegląd |
| Lekcje startowe | `src/lib/starter.js` | testy |
| Teksty READ | `src/lib/texts.js` | testy |
| **Teksty ekranu głównego** (powitanie, zaproszenie, boks po sesji i progi rekomendacji) | `src/lib/messages.js` (widok: `src/ui/Today.svelte`) | testy |
| Model danych użytkownika, zapis lokalny, klucze `localStorage` (`STORAGE`) | `src/lib/store.svelte.js` | testy |
| Dzień kalendarzowy (`YYYY-MM-DD`, czas lokalny) | `dayKey` w `src/lib/game.js` | `constants` |
| Łączenie danych przy synchronizacji | `src/lib/merge.js` | testy |
| API i baza | `api/api.php`, `api/schema.sql` | — |
| PWA, cache offline | `vite.config.js` | — |
| Aktualizacje aplikacji (wykrycie nowej wersji, przycisk w Settings) | `src/lib/update.js` | — |
| Nagłówki serwera | `public/.htaccess`, `api/.htaccess` | — |
| Mapa plików | `docs/STRUKTURA.md` | `readme` |

### Jak pilnujemy 100% zgodności

1. **`npm run check`** (`scripts/check.js`) — reguły mechaniczne: `colours` (kolory tylko w `theme.css`), `fonts`, `icons` (bez emoji, SVG tylko w `icons.js`), `constants` (każda stała zdefiniowana raz, także w komponentach; dzień tylko przez `dayKey`), `settings` (domyślne ustawienia i listy opcji tylko w `store.svelte.js`), `motion` (`@keyframes` tylko w `motion.css`, czasy przejść i krzywe tylko z `motion.js`), `rewards` (toasty osiągnięć tylko w `rewards.js`), `elements` (nazwy żywiołów tylko z `SKILLS`), `size` (≤ 200 linii), `readme` (każdy plik jest w `STRUKTURA.md`, każda podana ścieżka istnieje, odwołania „koncepcja §N” prowadzą do istniejących sekcji), `roadmap` (Roadmap w README = nagłówki w `pomysly-na-pozniej.md`), `logs` (dzienniki i audyty z datą, najnowsze na górze), `secrets`.
2. **Hook pre-commit** uruchamia check i testy; blokuje commit kodu bez wpisów w CHANGELOG i LESSONS-LEARNED.
3. **Przegląd i audyt** — sprzeczności znaczeniowych skrypt nie wykryje, dlatego dokumenty nie powtarzają wartości ani tekstów z kodu, tylko wskazują plik lub stałą. Przed każdym kamieniem milowym audyt w `docs/AUDYT.md`.

Nowa kategoria = nowy wiersz w tabeli + (jeśli się da) reguła w `scripts/check.js`.

---

## 4. Przed każdym commitem (obowiązkowe)

1. **`docs/CHANGELOG.md`** — wpis na górze: data, tytuł, *co zmienione → na co → dlaczego → które pliki*.
2. **`docs/LESSONS-LEARNED.md`** — wpis na górze: znalezione błędy (objaw, przyczyna, naprawa, wniosek); jeśli nic — co sprawdzono.
3. **Nowy plik** → wiersz w `docs/STRUKTURA.md`; nowa kategoria → wiersz SoT (§3).
4. **Zmiana zachowania** → odpowiednia sekcja `docs/koncepcja-projektu.md`; nowe ustalenie → `docs/DECYZJE.md`.
5. **`npm run check` i `npm test`** — hook zrobi to sam.
6. **Przed nową wersją z Roadmapy** — audyt w `docs/AUDYT.md`.

## 5. Zasady kodu

- Svelte 5 (runy), JavaScript z JSDoc. Plik źródłowy ≤ 200 linii.
- Logika w `src/lib/` (testowalna, bez UI), widok w `src/ui/`.
- Kolory, fonty i ikony tylko przez `theme.css` i `Icon`; ruch przez `motion.js` i `motion.css`. Żadnych emoji w UI.
- Widok nie liczy i nie ustala wartości: liczby, progi, opcje i teksty osiągnięć bierze z `src/lib/`.
- Eksperymenty wizualne najpierw w `prototypes/` (samodzielne HTML); do aplikacji trafiają po decyzji, przez `theme.css`.
