# Struktura projektu — mapa plików

Każdy plik projektu ma tu jeden wiersz (pilnuje tego `npm run check`). Który plik **decyduje** o danej kategorii (kolory, ikony, punktacja…), mówi tabela „Single source of truth” w [README.md](../README.md).

## Korzeń

| Plik | Rola |
|---|---|
| `README.md` | spis treści projektu, źródła danych, single source of truth, zasady commitów |
| `index.html` | punkt wejścia, meta PWA, ładowanie fontów |
| `package.json` · `package-lock.json` | zależności i komendy npm ([KOMENDY.md](KOMENDY.md)) |
| `vite.config.js` | Svelte + PWA (manifest, cache offline), proxy `/api` w dev |
| `.gitignore` | co nie trafia do repozytorium (sekrety, build, cache, `*.local.md`) |
| `.env.deploy.example` | wzór danych FTP dla `scripts/deploy.sh` |
| `.githooks/pre-commit` | przed commitem: `npm run check --staged` + testy |

## Dokumentacja — `docs/`

| Plik | Rola |
|---|---|
| `koncepcja-projektu.md` | co i dlaczego: cele, ekrany, algorytm nauki, wygląd (stan obowiązujący) |
| `DECYZJE.md` | rejestr decyzji z datą i powodem |
| `STRUKTURA.md` | ta mapa plików |
| `KOMENDY.md` | komendy npm |
| `pomysly-na-pozniej.md` | backlog |
| `CHANGELOG.md` | historia zmian (najnowsze na górze) |
| `LESSONS-LEARNED.md` | wnioski z błędów, jedna lista od najważniejszych |
| `AUDYT.md` | audyty zgodności z oceną (najnowsze na górze) |
| `DEPLOY.local.md` | instrukcja wgrania na serwer — **tylko lokalnie**, poza gitem |

## Wygląd — `src/styles/` (spis treści: `index.css`)

| Plik | Rola |
|---|---|
| `index.css` | spis treści warstwy wizualnej; importuje pliki w kolejności (importowany raz, w `src/main.js`) |
| `colours.css` | kolory: wspólne, Pearl, Obsidian; żywioły, holo, cienie |
| `typography.css` | fonty, nagłówki, klasy tekstu, pinyin nad znakami |
| `shape.css` | skala promieni zaokrągleń, odstęp bazowy |
| `motion.css` · `motion.js` | tempo i wszystkie `@keyframes` · odczyt tempa dla przejść Svelte |
| `base.css` | reset strony i elementów |
| `components.css` | wspólne klocki: `.card`, `.btn`, `.chip`, `.icon-btn`, `.field`, `.seal`, przełącznik haptyki |
| `holo.css` | warstwa osiągnięć: `.holo`, `.mastered-box`, rdza |
| `icons.js` | biblioteka ikon (rysuje `Icon.svelte`) i odznaki daily badges (`badge`, rysuje `BadgeIcon.svelte`) |

## Ekrany — `src/` i `src/ui/`

| Obszar | Pliki | Rola |
|---|---|---|
| Szkielet | `src/App.svelte` · `src/main.js` | nagłówek, zakładki, arkusze, toasty · start aplikacji |
| Wspólne klocki | `Icon.svelte` · `AudioButtons.svelte` · `Hanzi.svelte` · `Sheet.svelte` · `Notice.svelte` | ikona z biblioteki · Listen / Slow · hanzi z pinyinem (`ruby`) · arkusz od dołu · zamykany boks |
| LESSONS | `Lessons.svelte` · `LessonCard.svelte` · `LessonReorder.svelte` · `Today.svelte` · `DailyBadges.svelte` · `BadgeIcon.svelte` | ekran główny: aktywna lekcja, zwinięte, „Show all” · jedna lekcja (zwinięta / chipy + „Review lesson” / szczegóły, przytrzymanie) · tryb zmiany kolejności i wyboru aktywnej · nagłówek: niebo pory dnia, powitanie, boks sesji/konta, przyciski startu · 5 kształtów żywiołów zdobytych dziś + komunikat · jedna odznaka daily badge (też w podsumowaniu) |
| Dodawanie słów | `AddWords.svelte` · `Combine.svelte` · `ImportWords.svelte` | Type / Combine / Import · własna fraza · import ze zdjęcia/PDF |
| Wpisywanie | `PinyinInput.svelte` · `Suggestions.svelte` · `Keyboard.svelte` | pole QWERTY → pinyin → hanzi · rzędy tonów i kandydatów · własna klawiatura |
| Nauka | `Practice.svelte` · `Question.svelte` · `Feedback.svelte` · `Modes.svelte` | sesja · pytanie · 对/错 · Learning modes |
| Koniec sesji | `RevealElements.svelte` · `RevealMastery.svelte` · `Summary.svelte` · `Diamonds.svelte` | ekran odblokowanych żywiołów (jasny) · ekran maestrii (nocny), po jednym słowie · podsumowanie · 5 diamentów maestrii z błyskiem |
| Ćwiczenia (Drills) | `Drill.svelte` · `DrillMatch.svelte` · `DrillTones.svelte` · `DrillOrder.svelte` · `DrillDictation.svelte` | ekran ćwiczenia · pary · tony · zdanie · dyktando |
| READ | `Read.svelte` · `Reader.svelte` · `TextQuiz.svelte` | lista tekstów · czytnik · Check understanding |
| READ · LISTEN · WRITE | `ModeTile.svelte` | boks sesji jednego trybu na górze zakładki |
| LISTEN | `Listen.svelte` · `ListenPassive.svelte` · `ListenStory.svelte` | zakładka · słuchanie pasywne · historie karaoke |
| WRITE | `Write.svelte` · `WriteTrainer.svelte` · `WriteChars.svelte` · `Strokes.svelte` | zakładka · trener kresek · rysowanie (Hanzi Writer quiz) · animacja kresek |
| LIBRARY i słowo | `Library.svelte` · `WordCard.svelte` · `WordExtras.svelte` · `Report.svelte` | biblioteka · karta słowa · klasyfikatory, budowa znaków, zdania · zgłoszenie błędu |
| Postęp | `Elements.svelte` · `GoalBadge.svelte` · `Progress.svelte` | kropki i odznaki żywiołów · odznaka celu w nagłówku · arkusz Progress |
| Ustawienia | `Settings.svelte` | ustawienia, konto, kopia zapasowa |

## Logika i efekty — `src/lib/` (bez komponentów i bez stylów; czyste funkcje mają testy)

| Obszar | Pliki | Rola |
|---|---|---|
| Lekcje | `lessons.js` · `press.js` | kolejność, aktywna lekcja, podział listy (`LESSON_LIST`) · gest przytrzymania |
| Nauka | `quiz.js` · `session-build.js` · `session.js` · `distractors.js` · `stats.js` | umiejętności, tryby, kropki i odblokowania · budowanie sesji (pary, nowe słowa, kolejność) · przebieg i długości sesji · błędne opcje · % słowa/lekcji/tekstu, do powtórki, siła słowa |
| Gamifikacja i ćwiczenia | `game.js` · `rewards.js` · `drills.js` | XP, cel, seria, tydzień, pieczęcie · świętowanie (toasty, dźwięk, maestria) · generatory Drills |
| Język | `pinyin.js` · `dict.js` · `extras.js` | tony, sylaby, ocena · słownik i wyszukiwanie · zdania, budowa znaków |
| Treści | `starter.js` · `texts.js` · `messages.js` | lekcje startowe · teksty READ · teksty ekranu głównego i powiadomień |
| Wejście | `keyboard.js` · `import.js` | wybór i działanie klawiatury · OCR / PDF → słowa |
| Efekty | `audio.js` · `fx.js` · `haptics.js` | nagrania i głos · dźwięki, iskry, holo · wibracje |
| Aktualizacje | `update.js` | wykrycie nowej wersji, kropka i przycisk „Update now” w Settings |
| Dane użytkownika | `store.svelte.js` (+ opcje i domyślne ustawienia) · `app.svelte.js` · `merge.js` · `sync.js` · `report.js` | stan i zapis · stan UI · łączenie urządzeń · konto i API · kolejka zgłoszeń |

## Dane i serwer

| Plik / folder | Rola |
|---|---|
| `public/data/dict.json` · `dict-more.json` · `extras.json` | słownik HSK · reszta CC-CEDICT · zdania i budowa znaków (generowane, [KOMENDY.md](KOMENDY.md)) |
| `public/audio/words/` · `public/audio/texts/` | nagrania słów · nagrania zdań READ (generowane) |
| `public/ocr/` | modele OCR (PaddleOCR PP-OCRv6 tiny) dla importu ze zdjęcia — używa ich tylko `src/lib/import.js` |
| `public/icons/` · `public/.htaccess` | ikony PWA · HTTPS, cache i typ `.wasm` na serwerze |
| `api/api.php` · `api/.htaccess` | API: konto, stan, zgłoszenia · ochrona folderu |
| `api/schema.sql` · `api/update-0.4.0.sql` · `api/config.example.php` | tabele (raz) · aktualizacja bazy do 0.4.0 · wzór konfiguracji |

## Skrypty — `scripts/`

| Plik | Rola |
|---|---|
| `build-data.js` · `cedict.js` · `meanings.js` | budowa słownika · parser CC-CEDICT · czyszczenie definicji |
| `build-extras.js` | zdania Tatoeba + budowa znaków Make Me a Hanzi |
| `build-word-audio.js` · `audio-extra.txt` · `build-tts.js` | nagrania słów · dodatkowe słowa do nagrania · nagrania zdań READ |
| `check.js` | strażnik reguł (`npm run check`): uruchamia reguły i bramkę commita |
| `check/style.js` · `check/code.js` · `check/docs.js` · `check/util.js` | reguły: wygląd · kod i platforma · dokumentacja · wspólne funkcje |
| `deploy.sh` | opcjonalne wgrywanie przez FTPS (lftp) |

## Testy

| Plik | Rola |
|---|---|
| `tests/pinyin.test.js` · `quiz.test.js` · `stats.test.js` · `merge.test.js` · `game.test.js` · `drills.test.js` · `lessons.test.js` · `reveal.test.js` | pinyin · algorytm · postęp · synchronizacja · gamifikacja · ćwiczenia · kolejność lekcji · koniec sesji |
| `tests/meanings.test.js` · `cedict.test.js` · `extras.test.js` · `texts.test.js` · `keyboard.test.js` · `import.test.js` | definicje · CC-CEDICT · karta słowa · teksty · klawiatura · import |

Poza repozytorium (`.gitignore`): `node_modules/`, `dist/`, `scripts/.cache/`, `api/config.php`, `.env.deploy`, `*.local.md`.
