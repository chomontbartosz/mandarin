# Mandarin — pomysły na później

> Tylko to, czego **jeszcze nie ma**. Wdrożone rzeczy znikają z tej listy (historia: [CHANGELOG.md](CHANGELOG.md)). Kolejność w grupie = sugerowany priorytet. Na górze szczegóły kamieni milowych z README, niżej pozostałe pomysły i rozpisane tematy (A, B, C).

## Roadmap — szczegóły kamieni milowych

Lista i kolejność: [README.md → Roadmap](../README.md). Nagłówki poniżej muszą się z nią zgadzać (pilnuje `npm run check`).

### 0.6 — #2: Rebuilding core screens (home, lesson recap)
Ekran główny przebudowany w 0.5.3 (niebo pory dnia, 5 kształtów żywiołów, Review now). Zostało: ekran po lekcji; „żyjący” komunikat — **sekcja C**.

### 0.7 — #3: Gamification reinventing (including unlockables)
Do uzupełnienia.

### 0.8 — #4: Solidifying visual identity
Do uzupełnienia.

### 0.9 — #5: New functionality: generating high-quality audio for custom added words
Do uzupełnienia. Opcje: **sekcja A**.

### 0.10 — #6: New functionality: generating high-quality reading stories for custom added lessons
Do uzupełnienia. Opcje: **sekcja B**.

### 0.11 — #7: Re-thinking learning experience and content engagement
Do uzupełnienia.

### 0.12 — #8: Onboarding screen
Do uzupełnienia.

---

## Pozostałe pomysły

| Obszar | Pomysł | Uwagi |
|---|---|---|
| **Treści** | Nagrania zdań przykładowych (dziś głos systemu) | `edge-tts` dla zdań słów HSK 1–4, ok. 10–15 tys. plików, 100–150 MB |
| | „+ Add to lesson” w dymku READ | nieznane słowo z tekstu do lekcji jednym tapnięciem |
| | Automatyczna segmentacja dowolnych tekstów | `Intl.Segmenter('zh')` lub najdłuższe dopasowanie, z ręczną korektą |
| | Słowo dnia z historią znaku | etymologia z Make Me a Hanzi |
| | Znaki tradycyjne; przełącznik HSK 2.0 ↔ 3.0 | dane już są w słowniku (HSK 3.0) |
| **Ćwiczenia** | Rozumienie zdania ze słuchu; dyktando zdań | wymaga nagrań zdań |
| | Pisanie całych słów z pamięci bez konturu | dla zaawansowanych |
| | Pary mylone ze sobą (买/卖) i „podobnie wyglądające” znaki | ćwiczenie kontrastowe |
| | Wymowa: rozpoznawanie mowy | Web Speech Recognition działa tylko w Chrome — eksperyment |
| | Słuchanie przy zablokowanym ekranie | jeden długi plik audio na sesję + Media Session API |
| **Algorytm** | FSRS zamiast pudełek Leitnera | ts-fsrs; dokładniej przy setkach słów |
| | Biblioteka z 1 słowem: kilka identycznych pytań pod rząd | znany błąd brzegowy (kolejność „od łatwych” w obrębie słowa) |
| **Ekran główny** | „Żyjący” komunikat, który sam wybiera najważniejszą rzecz dnia | **sekcja C** |
| **Gamifikacja** | Więcej pieczęci (100 dni, 1000 słów, tony bez błędu) | lista w `SEALS` (`src/lib/game.js`) |
| **Wygląd** | Logo mandarynki i kolor marki | `--brand` już zarezerwowany w `theme.css` |
| | Motyw premium obsydian + perła + platyna; kolory tonów; font kaligraficzny 楷体 | opcje w Settings |
| | Holo reagujące na przechylenie telefonu | DeviceOrientation; na iOS wymaga zgody |
| **Konto** | Reset hasła e-mailem; logowanie przez Google | SMTP hostingu / OAuth |
| | Udostępnianie lekcji linkiem; synchronizacja w czasie rzeczywistym | |

---

## A. Audio dla słów dodanych później
Dziś: słowa spoza nagranych (HSK + 20 tys. najczęstszych) czyta **głos systemowy**, a aplikacja sama wysyła zgłoszenie „brak audio” (`reports`). Opcje, żeby takie słowa dostały naturalne nagranie:

| Opcja | Jak działa | Co trzeba zrobić | Czy na 100% za darmo? |
|---|---|---|---|
| **1. Darmowa kolejka na GitHub Actions** (polecana) | Raz dziennie workflow czyta zgłoszenia „brak audio” z `api.php?action=reports`, generuje mp3 przez `edge-tts` (te same głosy co dziś) i commituje je do repozytorium; przy kolejnym wgraniu trafiają na serwer. | Workflow `.github/workflows/tts.yml`, sekret `ADMIN_KEY` w repozytorium, skrypt `scripts/tts-queue.js` (na bazie `build-word-audio.js`). | **Tak** dla publicznego repozytorium; prywatne ma 2000 min/mies. gratis (wystarczy z zapasem). Ryzyko: `edge-tts` to nieoficjalny dostęp do głosów Edge — może przestać działać bez ostrzeżenia. Nagranie pojawia się z opóźnieniem (do następnego wgrania). |
| **2. Azure AI Speech** | `api.php` przy pierwszym odtworzeniu woła Azure i zapisuje mp3 na serwerze. | Konto Azure, zasób Speech, klucz w `config.php`. | **Nie** — oferta sprawdzona przez użytkownika jest darmowa tylko 30 dni, potem płatna (od ok. 9 USD/mies.). Oficjalny plan F0 wymaga konta z kartą. |
| **3. Google Cloud Text-to-Speech** | Jak 2, przez API Google. | Projekt Google Cloud z włączonym rozliczeniem, klucz w `config.php`. | **Nie w 100%** — jest miesięczny darmowy limit, ale wymaga karty i po przekroczeniu nalicza opłaty. |

Rekomendacja: **1**, a do czasu wdrożenia — zgłoszenia + `npm run word-audio` przy każdym wydaniu (słowa z `scripts/audio-extra.txt`).

---

## B. Teksty do własnych lekcji przez darmowy model językowy
Cel: przycisk „Write a story” przy lekcji → krótki dialog z jej słowami. Bez płatnego LLM.

**Jak to zbudować (niezależnie od dostawcy):**
1. W `config.php`: `'llm' => ['url' => '…/chat/completions', 'key' => '…', 'model' => '…']` — wszyscy poniżsi mają API zgodne z OpenAI, więc **zmiana dostawcy = zmiana tych 3 wartości**.
2. `api.php?action=story` (tylko dla zalogowanych, limit np. 20/dzień): prompt „HSK {poziom}, 8–10 linii dialogu, użyj słów: …, zwróć JSON {lines:[{who, zh, en}]}”. Klucz nigdy nie trafia do przeglądarki.
3. W aplikacji: segmentacja i **pinyin ze słownika** (nie z modelu — modele mylą tony), odrzucenie tekstu ze słowami spoza słownika, zapis jako własny tekst w READ. Audio: głos systemowy (później kolejka z sekcji A).

**Dostawcy z darmowym planem (stan na 12.2026 — limity się zmieniają, sprawdzić przy rejestracji):**

| Dostawca | Model | Darmowy limit | Karta? | Uwagi |
|---|---|---|---|---|
| **OpenRouter** | Qwen z dopiskiem `:free` | 50 zapytań/dzień; 1000/dzień po jednorazowym doładowaniu 10 USD | Nie | Najprostszy start; darmowe modele bywają przeciążone. |
| **Groq** | Qwen3 | dzienny limit zapytań i tokenów na model | Nie | Bardzo szybki. |
| **Cerebras** | Qwen3 | duży dzienny limit tokenów | Nie | Szybki, dobry na zapas. |
| **Cloudflare Workers AI** | modele Qwen | dzienny limit „neuronów” | Nie | Wymaga konta Cloudflare. |
| **Mistral** (plan Experiment) | Mistral Small/Medium | limit na minutę/miesiąc | Nie (weryfikacja telefonu) | Zapytania mogą służyć do trenowania. |
| ~~Google Gemini~~ | — | brak darmowego API (sprawdził użytkownik) | — | — |

**Czy na 100% za darmo?** Tak, dopóki mieścimy się w limitach i nie podpinamy karty — po przekroczeniu limitu API zwraca błąd, a nie rachunek. Ale: darmowe plany mogą zniknąć lub się zmienić z dnia na dzień, a dostawcy mogą używać zapytań do trenowania (wysyłamy tylko listę słów, bez danych osobowych). Dlatego punkt 1 — zmiana dostawcy to 3 wartości w configu.

---

## C. „Żyjący” komunikat na ekranie głównym
Jedno miejsce na ekranie głównym (np. nad lub zamiast komunikatu pod kształtami żywiołów), które przy każdym otwarciu **samo wybiera najważniejszy komunikat** z listy poniżej. Ma się często zmieniać i zawsze prowadzić do konkretnego działania (tapnięcie = krótka sesja z tymi słowami).

| Priorytet | Komunikat | Kiedy | Tapnięcie |
|---|---|---|---|
| 1 | „X minutes left to save your X-day streak” | seria ≥ 2 dni, dziś jeszcze bez sesji, wieczór | Review now |
| 2 | „X words are fading — Y days since you last heard them” | słowa z rdzą albo długo bez powtórki | sesja tylko z nimi |
| 3 | „X words are one step from mastery” | słowa z 4 z 5 żywiołów | sesja z brakującym żywiołem |
| 4 | „2 words left to master FIRE element in current class” | aktywna lekcja prawie domknięta w jednym żywiole | sesja: aktywna lekcja + ten żywioł |
| 5 | „3 words to 50 words mastered” | blisko okrągłej liczby (10, 25, 50, 100…) | Review now |
| 6 | „Well done! X words mastered today” | po sesji z nową maestrią | karta Progress |

**Zasady:**
- Wybór w jednym miejscu (`src/lib/messages.js` + funkcja wyboru w `src/lib/`), testowany.
- Ten sam komunikat najwyżej 2 dni z rzędu, potem następny w kolejce.
- Liczby zawsze prawdziwe i aktualne po każdej sesji.

