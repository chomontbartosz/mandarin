# Changelog

Nowe wpisy dodajemy **na górze, tuż pod tym opisem**. Każdy wpis: data i tytuł, a w nim *co zmienione → na co → dlaczego → które pliki*. Zasady: `README.md` §4.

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
