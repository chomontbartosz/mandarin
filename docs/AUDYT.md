# Audyt zgodności

Okresowe sprawdzenie trzech zasad projektu:
1. **Zgodność dokumentów:** dokumenty opisują stan obecny, bez sprzeczności z kodem i ze sobą nawzajem.
2. **Single source of truth:** każda rzecz jest ustalona w jednym miejscu (README → §3).
3. **Logiczny podział:** logika w `src/lib/`, widok w `src/ui/`, jeden plik na jedną kategorię.

Każdy audyt to nowy wpis **na górze** (najnowsze pierwsze): znaleziska → wprowadzone zmiany → ocena 1–100 dla każdej zasady. Audyt robimy przed każdym kamieniem milowym z Roadmapy.

---

## 2026-12-13 — Audyt 2 (przed 0.5.0)

Krótki audyt przed pierwszym kamieniem milowym, zaraz po przebudowie warstwy wizualnej (0.4.5) i podziale reguł `check`.

**Znalezione:** brak nowych duplikatów (check przechodzi, łącznie z nowymi regułami `themes`, `shape`, `styles`, `platform`). Nowa kategoria z 0.5 (lista lekcji: `LESSON_LIST`, `db.layout`) dostała wiersz w README §3, sekcję w koncepcji §6.2 i decyzję. Wierszy bez strażnika: 5 (API i baza, PWA, nagłówki serwera, zgłoszenia, frazy Combine), „przegląd”: 4.

**Ocena:** zgodność dokumentów 99/100, single source of truth 99/100, logiczny podział 99/100 — brakujący punkt jak w audycie 1: sensu zdań nie sprawdzi skrypt.

## 2026-12-13 — Audyt 1 (wersja 0.4.3 → 0.4.4)

### Znalezione: powielone źródła (zasada 2)

| # | Co | Gdzie | Problem |
|---|---|---|---|
| S1 | Domyślny cel dzienny 20 XP | `?? 20` w `store.svelte.js`, `GoalBadge.svelte`, `Practice.svelte`, `Progress.svelte`, `Settings.svelte`, `Summary.svelte`; `?? GOALS[0]` w `game.js` | 7 kopii wartości domyślnej, która już jest w `DEFAULT_SETTINGS`. |
| S2 | Długości sesji `[10, 15, 20, 30]` | `Modes.svelte`, `Settings.svelte` | Ta sama lista opcji wpisana dwa razy; opcje celu (`GOALS`) leżały w innym pliku niż reszta ustawień. |
| S3 | „Wszystkie rodzaje pytań” | `Modes.svelte` (`SKILLS.map(...)`) | Kopia `MODES.mix` z `quiz.js`. |
| S4 | Powiadomienie „Daily goal reached” | `Practice.svelte`, `WriteTrainer.svelte`, `Drill.svelte` | 3 kopie o różnej treści i działaniu (wibracja tylko w Practice). Zaliczony tekst READ w ogóle nie pokazywał celu. |
| S5 | Powiadomienie „X unlocked” i moment maestrii | `Practice.svelte`, `WriteTrainer.svelte` | 2 kopie; WRITE nie pokazywał momentu maestrii, gdy Earth był 5. żywiołem, i nie wibrował przy odblokowaniu. |
| S6 | XP za pisanie z pamięci | `WriteTrainer.svelte` (`addXP(1)`, tekst „+1 XP”) | Wartość wpisana w widok; tekst pomijał XP za poprawną odpowiedź Writing. |
| S7 | Animacje (`@keyframes`) | 11 animacji w 8 komponentach poza `theme.css`; `shake` w 3 miejscach (`theme.css`, `Drill.svelte`, `DrillMatch.svelte`), `stamp` w 2 (`Feedback.svelte`, `TextQuiz.svelte`) | Ten sam ruch zdefiniowany kilka razy, z różnymi wartościami. |
| S8 | Czasy przejść | liczby w 21 komponentach (120–800 ms) | Brak jednego źródła tempa ruchu; README twierdziło, że animacje są w `theme.css`. |
| S9 | Krzywa „ease-back” | `--ease-back` w `theme.css` i ta sama `cubic-bezier` wpisana w `Mastery.svelte` | 2 kopie. |
| S10 | Nazwa i kolor żywiołu Earth | `Write.svelte`, `WriteTrainer.svelte`, `WriteChars.svelte` | Wpisane ręcznie zamiast z `SKILL.writing`. |
| S11 | Tryby nauki | lista w `Modes.svelte`, nazwy w `Today.svelte` („Fix mistakes” vs „Fix Mistakes”), umiejętności w `quiz.js` | Jeden tryb opisany w 3 miejscach, z różną pisownią. |
| S12 | Klucze `localStorage` | `store.svelte.js`, `report.js`, `app.svelte.js`, `Today.svelte` | 5 kluczy w 4 plikach; dwa pliki miały stałą o tej samej nazwie `KEY`. |
| S13 | Doba w milisekundach i klucz dnia | `DAY` w `quiz.js`, `game.js`, `Elements.svelte`; `toLocaleDateString('sv')` w `store.svelte.js`, `Today.svelte`, `Settings.svelte`, `Progress.svelte` obok `dayKey` w `game.js` | Ta sama definicja w 3 + 4 miejscach. |
| S14 | Długości sesji spoza ustawień | „Practice this word” = 5 w `WordCard.svelte`, powtórka błędów w `Practice.svelte`, Drills z LISTEN = 10 w `Listen.svelte` | Liczby w widokach; Drills z LISTEN ignorowały ustawioną długość sesji. |
| S15 | Tony | `[1, 2, 3, 4, 5]` w `Suggestions.svelte`, nazwy tonów w `DrillTones.svelte` | Wiedza o pinyinie poza `pinyin.js`. |
| S16 | Liczba pipsów serii | `[0, 1, 2]` w `Elements.svelte` | Kopia `STREAK_TO_UNLOCK`. |
| S17 | Drills w LISTEN | `['dictation', 'tones']` w `Listen.svelte` | Przynależność ćwiczenia do zakładki poza `drills.js`. |
| S18 | Tempo „Slow” i autoodtwarzanie | `0.75` dwa razy i `0.7` w `audio.js`; opóźnienie 200/250/250/300 ms w `Question.svelte`, `DrillDictation.svelte`, `WordCard.svelte`, `DrillTones.svelte` | Ta sama decyzja w kilku miejscach, z różnymi wartościami. |
| S19 | Zakres suwaka tempa głosu | `Settings.svelte` | Opcja ustawienia poza store. |

### Znalezione: logika w widoku (zasada 3)

| # | Co | Gdzie | Problem |
|---|---|---|---|
| P1 | Siła słowa („Strongest first”) | `Library.svelte` | Wzór algorytmu w widoku, bez testu. |
| P2 | Procent znanych słów tekstu | `Read.svelte` | Obliczenie postępu w widoku, bez testu. |
| P3 | `theme.css` w mapie plików | `docs/STRUKTURA.md` | Wpisany w sekcji „Logika — `src/lib/`”, choć leży w `src/`. |

### Znalezione: nieaktualne wpisy w dokumentacji (zasada 1)

| # | Gdzie | Problem |
|---|---|---|
| D1 | `README.md` §3, wiersz gamifikacji | „seria z mrożeniem”; mrożenie usunięto w 0.4.3. |
| D2 | `docs/DECYZJE.md`, wiersz 2026-12-11 Gamifikacja | „seria z 1 mrożeniem na tydzień” przeczy wierszowi z 2026-12-12. |
| D3 | `README.md` §3, wiersz kształtów | Podaje, że animacje CSS są w `theme.css`; były w 8 komponentach. |
| D4 | `docs/koncepcja-projektu.md` §3 | Odsyła do „README.md → Zasoby”; ta sekcja nazywa się „Źródła danych i biblioteki”. |
| D5 | `docs/DEPLOY.local.md` | Osobne sekcje dla każdej wersji (0.4.0, 0.4.3) zamiast jednej procedury aktualizacji; zdanie „aplikacja zaktualizuje się sama” nieaktualne od 0.4.2 (przycisk Update now). |
| D6 | `docs/koncepcja-projektu.md` | Wbrew własnej zasadzie powtarzała wartości i teksty z kodu: opcje długości sesji i celu, progi rekomendacji, „+1 XP”, „60 s”, „co 30 min”, „5 s”, „×0,75”, „60%”, `s = 3`, liczby kandydatów, pełne teksty komunikatów. |
| D7 | `README.md` §3 | Wiersz `stats.js` wymieniał „rekomendację po sesji”, która od 0.4.3 jest w `messages.js`. |
| D8 | `docs/koncepcja-projektu.md` §6.2 | Akapit o `messages.js` wstawiony w środek listy 1–5. |

### Dlaczego `npm run check` tego nie wykrył
Reguła `constants` łapała tylko dwie stałe o tej samej nazwie (`const X =`). Nie widziała wartości wpisanych bezpośrednio w kod, domyślnych ustawień po `??`, powtórzonych `@keyframes` ani czasów animacji.
Pozostałe znaleziska (S11–S19) wyłapały dopiero nowe reguły `check` dodane w tym audycie.

### Wprowadzone zmiany (wersja 0.4.4)

| Znalezisko | Naprawa |
|---|---|
| S1, S2, S19 | `OPTIONS` i `DEFAULT_SETTINGS` w `src/lib/store.svelte.js`; braki uzupełniane przy wczytaniu i synchronizacji, więc widoki nie mają własnych wartości domyślnych. `GOALS` usunięte z `game.js`. |
| S3, S11 | `MODES` w `src/lib/quiz.js` ma umiejętności, nazwę i opis; `Modes.svelte` i `Today.svelte` tylko je wyświetlają. |
| S4, S5, S6 | Nowy `src/lib/rewards.js`: `celebrate`, `goalReached`, `understood`, `sealsWon` z tekstami i opóźnieniami. WRITE pokazuje teraz moment maestrii i wibruje przy odblokowaniu; READ i Drills pokazują cel dzienny tak samo jak sesja. Bonus trenera kresek: `TRAINER_XP` w `game.js`, a komunikat podaje pełne XP. |
| S7, S8, S9 | Nowy `src/lib/motion.js` (`MOTION`, `EASE_BACK`, ustawia `--t-*` i `--ease-back`) i `src/motion.css` (wszystkie `@keyframes`, `.shake`, `.stamp-in`, `prefers-reduced-motion`). Komponenty używają tylko tokenów; jednorazowa choreografia maestrii zostaje w `Mastery.svelte`. |
| S10 | Nazwa i kolor żywiołu z `SKILL.writing`. |
| S12 | `STORAGE` w `store.svelte.js` — jedyne miejsce z kluczami `localStorage`. |
| S13 | `DAY` eksportowany z `quiz.js`; dzień kalendarzowy tylko przez `dayKey` (`game.js`). |
| S14 | `WORD_SESSION` i `reviewLength` w `session.js`; `startDrill` w `app.svelte.js` — Drills z LISTEN używają ustawionej długości sesji. |
| S15, S16, S17, S18 | `TONES` w `pinyin.js`; pipsy z `STREAK_TO_UNLOCK`; `listen: true` w `DRILLS`; `SLOW` i `playSoon` w `audio.js`. |
| P1, P2 | `needsReview`, `wordStrength`, `textKnown` w `src/lib/stats.js`, z testami. |
| P3, D1–D8 | Poprawione README (§3, opis, Roadmap), DECYZJE (wiersz z datą zmiany), STRUKTURA, koncepcja (bez wartości i tekstów z kodu; wskazuje stałe i pliki), DEPLOY.local (jedna procedura + tabela kroków jednorazowych). |
| Strażnicy | Nowe reguły `npm run check`: `settings`, `motion`, `rewards`, `elements`, `roadmap`; `constants` obejmuje też komponenty i klucz dnia; `logs` obejmuje ten plik. |

Sprawdzenie: `npm run check` (72 pliki źródłowe, 112 w mapie) i 80/80 testów przechodzi, build bez ostrzeżeń. W przeglądarce (ekran telefonu): ekran główny, Custom session (tryby i rodzaje pytań), błędna odpowiedź (drgnięcie, stempel 错), LISTEN, READ (%), LIBRARY (Strongest first), Settings (opcje, suwak), WRITE.

### Świadomie lokalne (nie są duplikatami)
- **Układ komponentu** (odstępy, rozmiary, jednorazowe opóźnienia, np. pauza między liniami w LISTEN Stories czy czas zamknięcia momentu maestrii) — każda wartość występuje raz, w miejscu, które jej używa.
- **Dzienniki historyczne** (CHANGELOG, LESSONS-LEARNED, ten plik) opisują stan z dnia wpisu, więc mogą zawierać dawne wartości.
- **Zasady projektu w koncepcji** (4 opcje odpowiedzi, maks. 1 punkt serii na sesję, maks. 1 ponowienie) to reguły działania, nie wartości do strojenia.

### Ocena

| Zasada | Ocena | Uzasadnienie |
|---|---|---|
| 1. Zgodność dokumentów | **99/100** | Wszystkie znalezione sprzeczności poprawione; ścieżki, sekcje koncepcji i Roadmap pilnowane przez `check`. Punkt mniej: sens zdań w dokumentach może sprawdzić tylko przegląd. |
| 2. Single source of truth | **99/100** | Każda wartość i każdy tekst osiągnięcia ma jedno miejsce; reguły `check` (`constants`, `settings`, `motion`, `rewards`, `elements`) blokują powrót znalezionych typów duplikatów. Punkt mniej: dwie różne liczby o tym samym znaczeniu skrypt rozpozna tylko dla znanych wzorców. |
| 3. Logiczny podział | **99/100** | Obliczenia postępu przeniesione z widoków do `src/lib/` z testami; jeden plik na kategorię (ustawienia, tryby, nagrody, ruch, dźwięki, wibracje, klawiatura). Punkt mniej: `src/lib/` zawiera też stan i efekty UI (`app.svelte.js`, `fx.js`, `rewards.js`, `motion.js`) — opisane w STRUKTURA, ale to nie są czyste funkcje. |
