# Mandarin 中文

Mobilna aplikacja (PWA) do nauki chińskiego: słowa z HSK, 4 umiejętności-żywioły (木 znaczenie · 金 pinyin · 水 słuchanie · 火 przywołanie), krótkie czytanki i opcjonalna synchronizacja z własnym serwerem. Działa offline, bez konta.

**Ten plik to mapa projektu.** Mówi, gdzie co jest ustalone (single source of truth), jak zbudowany jest projekt i co trzeba zrobić przed każdym commitem. Gdy coś przenosisz, dodajesz lub zmieniasz jego rolę — najpierw popraw ten plik.

---

## 1. Dokumenty — co czytać i w jakiej kolejności

| # | Plik | Za co odpowiada |
|---|---|---|
| 1 | `README.md` | Mapa projektu, rejestr SoT, zasady pracy (ten plik) |
| 2 | `docs/plan-wdrozenia.md` | **Koncepcja i specyfikacja**: cele, ekrany, algorytm nauki, decyzje i ich uzasadnienie (*co i dlaczego*) |
| 3 | `docs/pomysly-na-pozniej.md` | Backlog: wszystko, czego świadomie nie robimy w MVP |
| 4 | `docs/CHANGELOG.md` | Historia zmian: co, na co, dlaczego, które pliki (najnowsze na górze) |
| 5 | `docs/LESSONS-LEARNED.md` | Dziennik błędów i problemów ze szczegółami i wnioskami, żeby ich nie powtarzać (najnowsze na górze) |
| 6 | `docs/DEPLOY.local.md` | Instrukcja wgrania na serwer. **Tylko lokalnie** — jest w `.gitignore`, nie trafia na GitHub |

**Zasada pierwszeństwa:** plan opisuje *intencję*, kod przechowuje *wartości*. Plan nie powtarza wartości (kolorów, stałych, treści) — wskazuje plik. Jeśli plan i kod sobie przeczą, poprawiamy to, co jest błędne, i zapisujemy to w CHANGELOG.

---

## 2. Single source of truth — gdzie co jest ustalone

Każda kategoria ma **dokładnie jedno** miejsce. Nigdzie indziej jej nie ustawiamy ani nie nadpisujemy. Kolumna „Strażnik” mówi, która reguła `npm run check` tego pilnuje.

| Kategoria | Jedyne miejsce | Strażnik |
|---|---|---|
| Koncepcja, zasady, rejestr decyzji | `docs/plan-wdrozenia.md` §1, §16 | przegląd |
| Funkcjonalność ekranów (specyfikacja) | `docs/plan-wdrozenia.md` §6 | przegląd |
| **Kolory** (Pearl/Obsidian, holo żywiołów, klejnoty kropek, maestria, cienie) | `src/theme.css` | `colours` |
| **Typografia** (rodziny fontów) | `src/theme.css` (ładowanie fontów: `index.html`) | `fonts` |
| Kształty, promienie, wspólne klasy i animacje (`.btn`, `.chip`, `.holo`, `.mastered-box`) | `src/theme.css` | przegląd |
| **Ikony** | `src/lib/icons.js` (rysuje je `src/ui/Icon.svelte`) | `icons` |
| Przyciski odtwarzania (Listen / Slow) | `src/ui/AudioButtons.svelte` | przegląd |
| **Stałe algorytmu nauki** (seria, interwały, wagi) | `src/lib/quiz.js` (góra pliku) | `constants` |
| Reguły pinyinu (sylaby, tony, sandhi, wpisywanie) | `src/lib/pinyin.js` | testy |
| Treści startowe (lekcje, czytanki, pytania) | `src/lib/starter.js` | testy |
| Głosy postaci w czytankach | `scripts/build-tts.js` (`VOICES`) | przegląd |
| Słownik (źródło i format) | `scripts/build-data.js` → `public/data/dict.json` (generowany) | — |
| Źródła audio słów (CDN, wersja) | `src/lib/audio.js` | — |
| Dźwięki efektów, wibracje, iskry | `src/lib/fx.js` | przegląd |
| Model danych użytkownika, zapis lokalny | `src/lib/store.svelte.js` (opis: plan §5) | testy |
| Łączenie danych przy synchronizacji | `src/lib/merge.js` | testy |
| API i baza danych | `api/api.php`, `api/schema.sql` | — |
| PWA, cache offline | `vite.config.js` | — |
| Nagłówki serwera (HTTPS, cache) | `public/.htaccess`, `api/.htaccess` | — |
| Wdrożenie | `scripts/deploy.sh`, `docs/DEPLOY.local.md` | `secrets` |
| Struktura projektu (ta mapa) | `README.md` | `readme` |

### Jak pilnujemy, żeby to była prawda

Sam README to tylko deklaracja. Pilnują jej trzy warstwy:

1. **`npm run check`** (`scripts/check.js`) automatycznie sprawdza reguły:
   - `colours` — żaden plik w `src/` poza `theme.css` nie ma koloru (`#hex`, `rgb()`, `hsl()`);
   - `fonts` — `font-family` tylko w `theme.css`;
   - `icons` — zero emoji w UI, kształty SVG tylko w `icons.js`;
   - `constants` — każda stała `export const NAZWA` zdefiniowana raz;
   - `size` — plik źródłowy ma najwyżej 200 linii;
   - `readme` — każdy plik projektu jest opisany w mapie poniżej, a każda ścieżka w README istnieje;
   - `logs` — CHANGELOG i LESSONS-LEARNED mają wpisy z datą, najnowsze na górze;
   - `secrets` i commit gate (tylko w hooku) — nie da się zacommitować `config.php`, `.env.deploy` ani `*.local.md`, a zmiana kodu bez wpisu w obu dziennikach jest blokowana.
2. **Hook pre-commit** (`.githooks/pre-commit`) uruchamia `check --staged` i testy przed każdym commitem. Włącza się sam przy `npm install` (skrypt `prepare`).
3. **Przegląd** — sprzeczności znaczeniowych (np. plan mówi „X”, a kod robi „Y”) skrypt nie wykryje. Dlatego plan nie trzyma wartości, tylko intencję. Przy każdej zmianie zachowania aktualizujemy odpowiednią sekcję planu w tym samym commicie.

Nowa kategoria = nowy wiersz w tabeli + (jeśli się da) nowa reguła w `scripts/check.js`.

---

## 3. Mapa projektu

```
mandarin/
├── README.md                 mapa projektu, SoT, zasady (ten plik)
├── index.html                punkt wejścia, meta PWA, ładowanie fontów
├── package.json              zależności i komendy npm
├── vite.config.js            Svelte + PWA (manifest, cache offline), proxy /api w dev
├── .gitignore                co nie trafia do repozytorium (sekrety, build, cache)
├── .env.deploy.example       wzór danych FTP dla deploy.sh (prawdziwy .env.deploy jest ignorowany)
├── .githooks/pre-commit      strażnik commitów: check + testy
│
├── docs/                     dokumentacja (patrz §1)
├── prototypes/               eksperymenty HTML do oglądania w przeglądarce, niezależne od aplikacji
│   ├── 01-kolorystyka.html   3 palety (Pearl & Ink · Rice Paper & Cinnabar · Midnight Aurora), jasny/ciemny
│   ├── 02-iridescent.html    3 style gradientu (Opal Pearl · Aurora Mesh · Prism Foil), reaguje na kursor
│   └── 03-po-lekcji.html     3 ekrany po lekcji (Zen Ledger · Pack Opening · Editorial Rings)
│
├── src/
│   ├── main.js               start aplikacji, odblokowanie audio na iOS
│   ├── App.svelte            nagłówek, dolne zakładki, arkusze, toasty
│   ├── theme.css             JEDYNE miejsce: kolory, fonty, kształty, holo, maestria
│   ├── lib/                  logika (bez UI)
│   │   ├── quiz.js           umiejętności, seria/odblokowanie/rdza, budowanie sesji, STAŁE algorytmu
│   │   ├── session.js        przebieg sesji: forma pytania, ponowienia, podsumowanie
│   │   ├── distractors.js    błędne opcje odpowiedzi
│   │   ├── pinyin.js         sylaby, tony, wpisywanie (parseInput), ocena odpowiedzi
│   │   ├── dict.js           ładowanie słownika, wyszukiwanie, kandydaci hanzi
│   │   ├── starter.js        3 lekcje startowe i czytanki z pytaniami
│   │   ├── store.svelte.js   dane użytkownika ($state), zapis lokalny, eksport/import
│   │   ├── app.svelte.js     stan UI: zakładka, arkusze, sesja, toasty, konto
│   │   ├── merge.js          łączenie danych z kilku urządzeń
│   │   ├── sync.js           komunikacja z api.php: konto, pobieranie/wysyłanie
│   │   ├── audio.js          nagrania słów i zdań, głos systemowy jako zapas
│   │   ├── fx.js             dźwięki Web Audio, wibracje, iskry, śledzenie holo
│   │   └── icons.js          JEDYNA biblioteka ikon (SVG 24×24, kreska 1,75)
│   └── ui/                   komponenty Svelte
│       ├── Icon.svelte  AudioButtons.svelte  Hanzi.svelte  Sheet.svelte      wspólne klocki
│       ├── Elements.svelte   kropki żywiołów (klejnoty, diamenty maestrii) i odznaki
│       ├── PinyinInput.svelte  wpisywanie QWERTY → pinyin z tonami → hanzi
│       ├── WordCard.svelte  Strokes.svelte                                   karta słowa, animacja kresek
│       ├── Lessons.svelte  AddWords.svelte  AccountBanner.svelte             zakładka LESSONS
│       ├── Practice.svelte  Question.svelte  Feedback.svelte  Summary.svelte  Mastery.svelte  Modes.svelte   ćwiczenia
│       ├── Read.svelte  Reader.svelte  TextQuiz.svelte                       zakładka READ
│       ├── Library.svelte                                                     zakładka LIBRARY
│       └── Settings.svelte                                                    ustawienia
│
├── public/                   pliki kopiowane bez zmian
│   ├── data/dict.json        słownik (generuje npm run data)
│   ├── audio/texts/          nagrania zdań z czytanek (generuje npm run tts)
│   ├── icons/                ikony aplikacji (PWA)
│   └── .htaccess             HTTPS i nagłówki cache na serwerze
│
├── api/                      backend synchronizacji (PHP 8 + MySQL)
│   ├── api.php               rejestracja, logowanie, wylogowanie, stan (GET/PUT)
│   ├── schema.sql            tabele bazy (uruchamiasz raz w phpMyAdmin)
│   ├── config.example.php    wzór danych MySQL (prawdziwy config.php jest ignorowany)
│   └── .htaccess             HTTPS, nagłówek Authorization, blokada wszystkiego poza api.php
│
├── scripts/
│   ├── build-data.js         pobiera słownik i listy nagrań → public/data/dict.json
│   ├── build-tts.js          generuje nagrania zdań głosami neuronowymi → public/audio/texts/
│   ├── check.js              strażnik reguł SoT (npm run check)
│   └── deploy.sh             opcjonalne wgrywanie przez FTPS (lftp)
│
└── tests/                    testy Vitest: pinyin.test.js, quiz.test.js, merge.test.js
```

Pliki generowane i lokalne (nie w repozytorium): `node_modules/`, `dist/`, `scripts/.cache/`, `api/config.php`, `.env.deploy`, `docs/DEPLOY.local.md`.

---

## 4. Przed każdym commitem (obowiązkowe)

1. **`docs/CHANGELOG.md`** — dopisz wpis **na górze, tuż pod tytułem**: data, krótki tytuł, a w nim *co zmienione → na co → dlaczego → które pliki*.
2. **`docs/LESSONS-LEARNED.md`** — dopisz wpis **na górze**: każdy błąd znaleziony przy tej zmianie lub w testach (objaw, przyczyna, naprawa, wniosek na przyszłość). Jeśli nic nie znaleziono, napisz to i podaj, co sprawdzono.
3. **README** — nowy plik opisz w mapie (§3), nowa kategoria = nowy wiersz SoT (§2).
4. **Plan** — jeśli zmienia się zachowanie aplikacji, popraw odpowiednią sekcję `docs/plan-wdrozenia.md`.
5. **`npm run check` i `npm test`** — hook zrobi to sam i zablokuje commit, jeśli coś się nie zgadza.

---

## 5. Komendy

| Komenda | Co robi |
|---|---|
| `npm install` | instaluje zależności i włącza hook pre-commit |
| `npm run dev` | aplikacja lokalnie: http://localhost:5173 |
| `npm run api` | lokalny serwer PHP dla API (wymaga MySQL) |
| `npm test` | testy logiki |
| `npm run check` | strażnik reguł SoT |
| `npm run build` | wersja produkcyjna do `dist/` |
| `npm run preview` | podgląd zbudowanej wersji |
| `npm run data` | ponownie buduje słownik |
| `npm run tts` | generuje brakujące nagrania zdań (`-- --force` = wszystkie od nowa; wymaga `pip3 install edge-tts`) |

## 6. Zasady kodu

- Svelte 5 (runy), czysty JavaScript z JSDoc, bez TypeScriptu.
- Plik źródłowy: najwyżej 200 linii. Większy dzielimy.
- Kolory, fonty i ikony tylko przez zmienne z `theme.css` i komponent `Icon`. Żadnych emoji w UI.
- Logika w `src/lib/` (testowalna, bez UI), widok w `src/ui/`.
- Eksperymenty wizualne najpierw w `prototypes/` (samodzielne pliki HTML; otwórz `npm run dev` → http://localhost:5173/prototypes/01-kolorystyka.html albo dwuklikiem). Kolory wpisane w prototypach nie obowiązują aplikacji — do aplikacji trafiają dopiero po decyzji, przez `theme.css`.

## 7. Licencje danych

Słownik: complete-hsk-vocabulary (MIT). Nagrania słów: audio-cmn (CC BY-SA). Kreski: hanzi-writer-data (Arphic Public License). Nagrania zdań: wygenerowane usługą Microsoft Edge TTS (edge-tts) — do użytku w tym projekcie; przy publicznym, komercyjnym wydaniu warto przejść na płatne API TTS (patrz `docs/pomysly-na-pozniej.md`).
