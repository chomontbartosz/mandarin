# Mandarin 中文

Mobilna aplikacja (PWA) do nauki chińskiego: słownik HSK + CC-CEDICT, 5 umiejętności-żywiołów (木 znaczenie · 金 pinyin · 水 słuchanie · 火 przywołanie · 土 pisanie), czytanki, słuchanie, pisanie znaków, ćwiczenia dodatkowe, XP i pieczęcie oraz opcjonalna synchronizacja z własnym serwerem. Działa offline, bez konta.

**Ten plik to spis treści projektu:** gdzie co jest opisane, z czego korzystamy, który plik o czym decyduje i co zrobić przed commitem. Gdy dodajesz plik albo zmieniasz jego rolę — najpierw popraw ten plik i [docs/STRUKTURA.md](docs/STRUKTURA.md).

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
| Kształty, promienie, wspólne klasy i animacje CSS (`.btn`, `.chip`, `.holo`, `.mastered-box`) | `src/theme.css` | przegląd |
| **Ikony** | `src/lib/icons.js` (rysuje `src/ui/Icon.svelte`) | `icons` |
| Przyciski odtwarzania (Listen / Slow) | `src/ui/AudioButtons.svelte` | przegląd |
| **Umiejętności i żywioły** (nazwy, znaki, kolejność, formy odpowiedzi) | `SKILLS` w `src/lib/quiz.js` (kolory żywiołów: `src/theme.css`) | `constants` |
| **Stałe algorytmu nauki** (seria, interwały, wagi) | `src/lib/quiz.js` (góra pliku) | `constants` |
| Postęp słowa i lekcji (%), „do powtórki”, rekomendacja po sesji | `src/lib/stats.js` | testy |
| **Punktacja i gamifikacja**: XP, cel dzienny, seria z mrożeniem, tydzień, pieczęcie 印 | `src/lib/game.js` (widoki: `src/ui/GoalBadge.svelte`, `src/ui/Progress.svelte`) | testy |
| Ćwiczenia dodatkowe (Drills) | `src/lib/drills.js` (widoki: `Drill*.svelte` w `src/ui/`) | testy |
| Reguły pinyinu (sylaby, tony, ocena odpowiedzi) | `src/lib/pinyin.js` | testy |
| **Klawiatura**: wybór (własna / systemowa), układ, działanie klawiszy | `src/lib/keyboard.js` (wygląd: `src/ui/Keyboard.svelte`) | testy |
| **Dźwięki efektów**, iskry, śledzenie holo | `src/lib/fx.js` | przegląd |
| **Wibracje** | `src/lib/haptics.js` | przegląd |
| Źródła audio słów (kolejność) | `src/lib/audio.js`; znacznik `a`: `scripts/build-data.js` | — |
| Słownik (źródła, format, klasyfikatory) | `scripts/build-data.js` (+ `scripts/cedict.js`) | testy |
| Czyszczenie definicji | `scripts/meanings.js` | testy |
| Karta słowa: zdania, budowa znaków | dane: `scripts/build-extras.js`; logika: `src/lib/extras.js`; widok: `src/ui/WordExtras.svelte` | testy |
| Import słów ze zdjęcia / PDF (**jeden plik**) | `src/lib/import.js` (widok: `src/ui/ImportWords.svelte`) | testy |
| Własne frazy („Combine”) | `addCustom` w `src/lib/store.svelte.js` | — |
| Zgłoszenia błędów słów | `src/lib/report.js` → `api/api.php` (tabela `reports`) | — |
| Głosy nagrań (słowa, postacie READ) | `scripts/build-word-audio.js` (`VOICE`), `scripts/build-tts.js` (`VOICES`) | przegląd |
| Lekcje startowe | `src/lib/starter.js` | testy |
| Teksty READ | `src/lib/texts.js` | testy |
| **Teksty ekranu głównego** (powitanie, zaproszenie, powiadomienia po sesji) | `src/lib/messages.js` (widok: `src/ui/Today.svelte`) | testy |
| Model danych użytkownika, zapis lokalny | `src/lib/store.svelte.js` | testy |
| Łączenie danych przy synchronizacji | `src/lib/merge.js` | testy |
| API i baza | `api/api.php`, `api/schema.sql` | — |
| PWA, cache offline | `vite.config.js` | — |
| Aktualizacje aplikacji (wykrycie nowej wersji, przycisk w Settings) | `src/lib/update.js` | — |
| Nagłówki serwera | `public/.htaccess`, `api/.htaccess` | — |
| Mapa plików | `docs/STRUKTURA.md` | `readme` |

### Jak pilnujemy 100% zgodności

1. **`npm run check`** (`scripts/check.js`) — reguły mechaniczne: `colours` (kolory tylko w `theme.css`), `fonts`, `icons` (bez emoji, SVG tylko w `icons.js`), `constants` (każda stała zdefiniowana raz), `size` (≤ 200 linii), `readme` (każdy plik jest w `STRUKTURA.md`, każda podana ścieżka istnieje, odwołania „koncepcja §N” w kodzie prowadzą do istniejących sekcji), `logs` (dzienniki z datą, najnowsze na górze), `secrets`.
2. **Hook pre-commit** uruchamia check i testy; blokuje commit kodu bez wpisów w CHANGELOG i LESSONS-LEARNED.
3. **Przegląd** — sprzeczności znaczeniowych skrypt nie wykryje, dlatego dokumenty nie powtarzają wartości z kodu, tylko wskazują plik.

Nowa kategoria = nowy wiersz w tabeli + (jeśli się da) reguła w `scripts/check.js`.

---

## 4. Przed każdym commitem (obowiązkowe)

1. **`docs/CHANGELOG.md`** — wpis na górze: data, tytuł, *co zmienione → na co → dlaczego → które pliki*.
2. **`docs/LESSONS-LEARNED.md`** — wpis na górze: znalezione błędy (objaw, przyczyna, naprawa, wniosek); jeśli nic — co sprawdzono.
3. **Nowy plik** → wiersz w `docs/STRUKTURA.md`; nowa kategoria → wiersz SoT (§3).
4. **Zmiana zachowania** → odpowiednia sekcja `docs/koncepcja-projektu.md`; nowe ustalenie → `docs/DECYZJE.md`.
5. **`npm run check` i `npm test`** — hook zrobi to sam.

## 5. Zasady kodu

- Svelte 5 (runy), JavaScript z JSDoc. Plik źródłowy ≤ 200 linii.
- Logika w `src/lib/` (testowalna, bez UI), widok w `src/ui/`.
- Kolory, fonty i ikony tylko przez `theme.css` i `Icon`. Żadnych emoji w UI.
- Eksperymenty wizualne najpierw w `prototypes/` (samodzielne HTML); do aplikacji trafiają po decyzji, przez `theme.css`.
