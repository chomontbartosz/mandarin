# Mandarin — plan wdrożenia (MVP)

> Ustalenia z 2026-12-11. Ten dokument jest źródłem prawdy dla **koncepcji, zasad i decyzji** MVP (co i dlaczego).
> **Dokładne wartości** (kolory, stałe algorytmu, treści, ikony) są tylko w plikach kodu wskazanych w [README.md](../README.md) — tutaj ich nie powtarzamy.
> Wszystko, czego teraz nie robimy, jest w [pomysly-na-pozniej.md](pomysly-na-pozniej.md).

---

## 1. Cel i zasady

- Najprostsza możliwa aplikacja webowa do nauki chińskiego. **Mobile-first**, UI po angielsku, a przy każdym hanzi pinyin.
- MVP ma 3 zakładki: **LESSONS · READ · LIBRARY**. Zakładki LISTEN i WRITE są na później.
- Zasady kodu:
  - minimum plików i zależności;
  - każdy plik ma najwyżej ok. 200 linii;
  - logika (czyste funkcje) jest oddzielona od UI;
  - cały wygląd konfigurujemy w **jednym pliku** (`theme.css`).
- Charakter: spokojna, premium aplikacja w stylu „zen”. Na jej tle **odznaczenia i maestria błyszczą jak holograficzne karty TCG**.

---

## 2. Technologia (decyzja ostateczna)

| Warstwa | Wybór | Dlaczego |
|---|---|---|
| Frontend | **Svelte 5 + Vite**, czysty JavaScript (typy opisane w JSDoc, bez TS) | Najmniej kodu na komponent i reaktywność bez dodatkowych bibliotek. **Wbudowane animacje** (`transition`, `spring`, `tweened`) są kluczowe dla mikrointerakcji. Bundle ok. 15–25 KB. |
| PWA | **vite-plugin-pwa** | Instalacja na ekranie głównym i działanie offline (aplikacja, słownik i audio w cache). |
| Hosting | **Własny serwer i domena**, wgrywanie przez FTP | Wszystko w jednym miejscu: pliki, domena i baza. Bez limitów planów darmowych i bez zależności od zewnętrznych usług. Wymaga **HTTPS** (bez niego PWA ani service worker nie działają). |
| Konto i dane | **Własny MySQL + jeden plik `api.php`** (PHP 8, PDO), ok. 120–150 linii | Rejestracja, logowanie i zapis postępu. Konto jest opcjonalne: bez niego wszystko działa lokalnie. |
| Testy | **Vitest**, tylko dla logiki (`quiz.js`, narzędzia pinyin) | Algorytm nauki i ocena odpowiedzi muszą być pewne. UI testujemy ręcznie. |

**Odrzucone alternatywy** (każda by zadziałała, ale dałaby więcej kodu albo pracy):
- **React + TS**: największy ekosystem, ale więcej boilerplate'u i plików, animacje wymagają dodatkowej biblioteki.
- **Vue 3**: niemal równie dobry wybór, tylko nieco bardziej rozwlekły.
- **Vanilla JS w jednym pliku** (tak zbudowane jest narzędzie z HSK.html): bez kroku budowania, ale ręczne aktualizowanie DOM przy kilkunastu widokach, kontach i synchronizacji szybko staje się kruche.
- **Vercel / Appwrite**: Appwrite technicznie da wszystko w jednym miejscu (hosting z własną domeną, logowanie, baza), ale to kolejna zewnętrzna usługa z limitami planu darmowego. Vercel nie oferuje MySQL. Skoro masz już hosting z domeną i MySQL, a dodatkowy kod to ok. 150 linii, wybieramy własny serwer.

**Architektura local-first.** Stan zapisuje się najpierw w `localStorage`, więc aplikacja zawsze działa natychmiast, offline i bez logowania. Konto i synchronizacja z MySQL to opcjonalna warstwa (sekcja 14).

---

## 3. Biblioteki i dane

| Potrzeba | Narzędzie | Licencja | Rola |
|---|---|---|---|
| Słownik | **complete-hsk-vocabulary** (drkameleon, GitHub) | MIT | Ok. 11 tys. słów: hanzi, pinyin, znaczenia, poziom HSK 2.0 i 3.0, częstość. Jedyna baza słów w MVP. |
| Pinyin | Własny moduł `src/lib/pinyin.js` (ok. 100 linii, z testami) | – | Zamiana `hao3` ↔ `hǎo`, podział na sylaby, ocena odpowiedzi. Zastąpił pinyin-pro: mniej zależności, a dopasowanie po inicjałach (`nh` → 你好) robi `dict.js`. |
| Kolejność kresek | **Hanzi Writer** (+ dane Make Me a Hanzi z CDN) | MIT / Arphic | Animacja kresek na karcie nowego słowa i w LIBRARY. |
| Tooltip | **@floating-ui/dom** | MIT | Pozycja dymka nad słowem w READ (automatycznie przesuwa się, gdy brakuje miejsca). Ok. 3 KB. |
| Audio | **hugolpz/audio-cmn** + wbudowane `speechSynthesis` | CC BY-SA | Nagrania native speakera (sylaby z tonami i słowa HSK), a dla reszty syntezator mowy (sekcja 10). |
| Efekty | **canvas-confetti** | ISC | Rozbłyski ✦ w kolorach holo przy odblokowaniach. Ok. 6 KB. |
| Backend | Własny `api.php` (PHP 8 + PDO MySQL), bez frameworka | – | Rejestracja, logowanie i synchronizacja postępu. |
| Pinyin nad hanzi | Natywny HTML `<ruby>` | – | Bez biblioteki. Szczegóły w sekcji 6.10. |

**Dlaczego audio-cmn:**
- **Tone Perfect** (Michigan State University) ma świetną jakość, ale licencję CC BY-NC-ND (tylko niekomercyjnie, bez modyfikacji).
- **Forvo** jest płatne.
- **Neuronowy TTS** (Azure/Google) jest najlepszy do całych zdań, więc trafił do pomysłów na później.
- audio-cmn ma otwartą licencję i nagrania prawdziwego głosu, co jest najlepszym wyborem na MVP.

**Skrypt `scripts/build-data.js`** (uruchamiany jednorazowo, nie przy każdym buildzie):
1. Pobiera listę HSK i zapisuje `public/data/dict.json` z polami `{id,h,p,k,m,l,l3,f}`. Po kompresji ok. 300–400 KB.
2. Zapisuje w `dict.json` listę sylab z nagraniem i flagę `a:1` przy słowach, które mają nagranie w audio-cmn.
   - **Decyzja (2026-12-11):** nagrania 24 kb/s ważą razem 46 MB, więc nie kopiujemy ich na serwer. Lecą z CDN jsDelivr (przypięte do konkretnego commita), a service worker cache'uje je przy pierwszym odtworzeniu.

**Atrybucja.** Ekran „About” wymienia autorów danych (CC BY-SA i Arphic tego wymagają).

---

## 4. Struktura projektu

Mapa folderów i plików oraz informacja, który plik za co odpowiada, jest **tylko w [README.md](../README.md)** (sekcje „Mapa projektu” i „Single source of truth”).

---

## 5. Model danych

### 5.1 Słownik (`dict.json`, tylko do odczytu)
```js
{ id:'好|hǎo', h:'好', p:'hǎo', k:'hao', m:['good','well','fine'], l:1, l3:1, f:87 }
// k = pinyin bez tonów i spacji (klucz wyszukiwania), l = HSK 2.0, l3 = HSK 3.0, f = ranking częstości
```
- **ID słowa = `hanzi|pinyin`**. Rozróżnia znaki o kilku wymowach (行|xíng vs 行|háng).
- Tylko **znaki uproszczone**.
- W UI pokazujemy poziom **HSK 2.0**, bo pasuje do podręczników „HSK Standard Course”. HSK 3.0 przechowujemy na przyszłość.

### 5.2 Stan użytkownika (`localStorage['mandarin']`, synchronizowany)
```js
{
  v: 1,
  lessons: [{ id, title, zh, words:['好|hǎo',…], text:'t1'|null, t, del? }],   // t = updatedAt, del = usunięta (tombstone)
  progress: {                                    // klucz: id słowa
    '好|hǎo': {
      meaning:   { s, u, box, due, ok, bad, lapse, sess, rusty, t },
      pinyin:    { … }, listening: { … }, recall: { … }
    }
  },
  seen:    { '好|hǎo': ts },                      // karta nowego słowa już pokazana
  lookups: { '好|hǎo': 3 },                       // ile razy sprawdzone w READ
  texts:   { t1: { done: ts, t } },               // tekst odblokowany (zaliczone pytania)
  days:    { '2026-12-11': { ok, bad, unlocks, mastered, texts, t } },   // dzienne podsumowania
  settings:{ expert:false, sessionLen:15, theme:'auto', sfx:true, haptics:true, rate:0.9, t }
}
```
Pola stanu umiejętności:
- `s`: seria 0–3,
- `u`: moment odblokowania lub `null`,
- `box`: pudełko Leitnera 0–5,
- `due`: termin powtórki,
- `ok`/`bad`: liczniki poprawnych i błędnych odpowiedzi,
- `lapse`: „świeżość” błędów (zanika z czasem),
- `sess`: ID sesji, w której ostatnio przybył punkt serii,
- `rusty`: element zardzewiał (trzeba powtórzyć).

`days` to dzienne podsumowania. Dzięki nim XP i streak z przyszłej gamifikacji **policzymy wstecz**, więc nic z MVP nie przepadnie.

### 5.3 Treści startowe (`starter.js`)
```js
lessons: [{ id:'s1', title:'Hello', zh:'你好', words:[…10 id], text:'t1' }, …]
texts: { t1: {
  title:'Meeting a friend', zh:'认识朋友',
  lines: [ { who:'王明', seg:[['你好','nǐ hǎo','hello'],['！']], en:'Hello!' }, … ],   // tekst ręcznie podzielony na słowa
  quiz:  [ { q:'What is his name?', options:['Wang Ming','David','Anna'], a:0 }, … ]
}}
```
Teksty są **ręcznie podzielone na słowa i opisane pinyinem**, dlatego tooltipy są w 100% poprawne. W MVP nie ma automatycznej segmentacji.

---

## 6. Ekrany i funkcje

### 6.1 Nawigacja
- **Dolny pasek zakładek** (strefa kciuka): Lessons 课 · Read 读 · Library 字. W pełnej wersji dojdą Listen 听 i Write 写.
- **Nagłówek**: logotyp „Mandarin”, kropka statusu synchronizacji, ⚙️ ustawienia.
- Ekrany pomocnicze otwierają się jako **arkusz wysuwany od dołu**: Add words, Learning Modes, Settings, karta słowa.

### 6.2 LESSONS (ekran główny)
Od góry:
1. Duży przycisk **PRACTICE NOW** (Smart Mix, wszystkie lekcje, domyślna długość sesji).
2. Drugi przycisk **LEARNING MODES**.
3. **Karty lekcji** w formie akordeonu. Najpierw 3 lekcje startowe, potem własne.
   - **Zwinięta:** tytuł EN + 中文, cienki pasek postępu (odsetek odblokowanych umiejętności), rząd ok. 10 chipów słów (hanzi z pinyinem i kropkami żywiołów).
   - **Rozwinięta:** lista słów (hanzi + pinyin, znaczenie, kropki), przycisk **PRACTICE THIS LESSON**, **+ Add words**, menu „…” (zmień nazwę, usuń słowo, usuń lekcję).
4. Przerywana karta **+ New lesson** na końcu listy. Dodatkowo ikona „+” w nagłówku sekcji, więc przycisk jest zawsze widoczny.

Postęp jest **globalny dla słowa**. Słowo obecne w dwóch lekcjach ma jeden stan, a postęp lekcji to agregat jej słów.

### 6.3 New lesson / Add words
- **New lesson**: arkusz z polem nazwy (EN, opcjonalnie 中文), potem od razu Add words.
- **Add words**: `PinyinInput` w trybie `word`.
  - Tap na kandydata dodaje słowo (animacja ✓), pole się czyści i można wpisywać dalej.
  - Słowa już obecne w lekcji mają ✓ i są wyszarzone.
- Lekcje startowe są edytowalne jak każde inne. Tekst READ zostaje przypięty do lekcji.

### 6.4 PinyinInput: wpisywanie QWERTY → pinyin → hanzi
**Wspólne dla wszystkich trybów:**
- atrybuty pola: `autocapitalize=off autocorrect=off spellcheck=false autocomplete=off enterkeyhint=done`;
- małe litery, `v` = `ü`, spacje i apostrofy ignorowane, cyfry 1–5 po sylabie ustawiają ton;
- **pasek podpowiedzi przyklejony nad klawiaturą telefonu**, jak w prawdziwym IME (VisualViewport API).

**Dwa rzędy podpowiedzi:**
- **Rząd 1, tony.** Po wpisaniu `hao` pojawia się `hāo · háo · hǎo · hào`. Jeśli nic nie wybierzesz, zostaje **ton neutralny** (`hao`).
- **Rząd 2, hanzi.** Kandydaci pasujący do wpisu. **Po wybraniu tonu lista zawęża się do słów z dokładnie tym pinyinem** (np. `hǎo` → 好). Bez wybranego tonu widać wszystkie homofony.

| Tryb | Gdzie | Rząd tonów | Rząd hanzi |
|---|---|---|---|
| `word` | Add words, szukanie w LIBRARY | Tylko wymowy istniejące w słowniku, wg częstości | Hanzi + pinyin + krótkie znaczenie, maks. 12. Kolejność: dokładne dopasowanie → początek słowa → poziom HSK → częstość. Działają też inicjały (`nh` → 你好). |
| `pinyin` | Pytanie „Pinyin” (hanzi → pinyin) | **Zawsze wszystkie 5 wariantów** dla aktywnej sylaby, żeby nie zdradzać odpowiedzi | Brak |
| `hanzi` | Pytania „Listening” (wpisywanie) i „Recall” | Opcjonalny filtr (wymowy ze słownika) | Hanzi **bez znaczeń** i bez wyróżniania słów z lekcji. Kolejność wg częstości, jak w zwykłym IME. Tap na hanzi wysyła odpowiedź. |

**Słowa wielosylabowe w trybie `pinyin`:**
- Podczas pisania **nie wymuszamy liczby sylab**: `er` zostaje jedną sylabą (nie `e` + `r`). Wpis dzielimy najdłuższymi pasującymi sylabami z tabeli ok. 410 sylab; spacja, apostrof i cyfra tonu wyznaczają granicę ręcznie (`xi'an`).
- **Pole pokazuje tony na żywo**: wybranie tonu przepisuje pole na `ér zi`; cyfra po sylabie (`er2`) od razu zamienia się na znak tonu.
- Nad rzędem tonów jest wiersz „Tone for: ér · zi” — wybór sylaby, której ton ustawiamy. Tap ustawia ton i przechodzi do następnej sylaby.
- Przycisk **Check pokazuje całą odpowiedź** („Check ér zi”), więc jasne jest, że sprawdzamy całe słowo.
- Dopiero przy sprawdzaniu, jeśli liczba sylab nie zgadza się z odpowiedzią (np. `xian` dla 西安), dzielimy ponownie na właściwą liczbę, zachowując wybrane tony.
- Sylaba bez wybranego tonu ma ton neutralny.

**Gwarancja w trybie `hanzi`:** jeśli wpisany klucz jest dokładnie poprawny, prawidłowe hanzi zawsze jest wśród 8 widocznych kandydatów. Gdy nie mieści się w limicie, wstawiamy je w losowe miejsce.

### 6.5 Practice: ekran pytania
- **Góra:** cienki pasek postępu + licznik **`7 / 15`** + ✕ (potwierdzenie „End session?”; odpowiedzi już udzielone zostają zapisane).
- **Karta pytania:** etykieta umiejętności (żywioł + nazwa), polecenie, bodziec (hanzi / znaczenie EN / 🔊), pole odpowiedzi (4 opcje albo `PinyinInput`).
- **Przyciski pomocnicze:** 🔊 i 🐢 (wolniej) przy pytaniach ze słuchu, 💡 **Hint** (odpowiedź z podpowiedzią daje „assisted”, sekcja 8.5), **I don't know** (jak błąd, ale bez potrząsania).
- **Po odpowiedzi** pojawia się panel informacji zwrotnej:
  - pieczątka **对** albo **错**;
  - pełne słowo: hanzi z pinyinem, znaczenie, **automatyczne odtworzenie wymowy**;
  - przy błędzie w pinyinie porównanie sylab: „you: hǎo · correct: hào” z wyróżnieniem różnicy;
  - po poprawnej odpowiedzi **przejście dalej po ok. 1 s** (tap przyspiesza), po błędnej przycisk **Continue**.
- **Klawiatura na desktopie:** 1–4 wybiera opcję, Enter przechodzi dalej.
- **Karta nowego słowa** (przed pierwszym pytaniem o słowo):
  - duże hanzi, pinyin, znaczenie, automatyczne 🔊, animacja kresek (Hanzi Writer), przycisk **Got it**;
  - nie liczy się do licznika N.
- **Podsumowanie sesji:**
  - wynik `12/15`;
  - **odblokowane w tej sesji żywioły** (z efektem holo) i nowe słowa z pełną maestrią;
  - lista „To review” (słowa z błędami);
  - przyciski **Practice these** i **Done**.

### 6.6 LEARNING MODES (arkusz)
- **Tryb:**
  - 🔀 **Smart Mix** (domyślny, wszystkie umiejętności, z kolejnością odblokowywania)
  - 👁 **Recognize** (Meaning + Pinyin)
  - 🎧 **Listen** (Listening)
  - ⌨️ **Recall** (Recall)
  - 🩹 **Fix Mistakes** (tylko słabe, zardzewiałe i zaległe; gdy nic takiego nie ma: „Nothing to fix ✦”)
- **Zakres:** chip **All lessons** albo wybór wielu lekcji.
- **Długość:** 10 / 15 / 20 / 30. Domyślna wartość pochodzi z ustawień, tutaj można ją zmienić dla tej sesji.
- Przycisk **Start**.

### 6.7 READ
- **Lista tekstów** (3 startowe). Każda karta pokazuje:
  - tytuł EN + 中文 i lekcję;
  - **„You know 70% of words”**, czyli odsetek słów tekstu z odblokowanym Meaning;
  - status: pieczęć **懂** (zrozumiano), jeśli tekst jest odblokowany.
- **Czytnik:**
  - tekst ułożony linia po linii, każde słowo to komponent `Hanzi` z pinyinem nad spodem;
  - na górze przełączniki **Pinyin** (lokalny, niezależny od trybu eksperta) i **Translations**;
  - przy każdej linii 🔊 (całe zdanie) i 👁 (tłumaczenie tej linii);
  - **słowa z lekcji** mają kropkowane podkreślenie w kolorze stanu: szare (w nauce), holo (pełna maestria).
- **Tap na słowo:**
  - słowo dostaje delikatne tło i **dymek nad nim z samym pinyinem i znaczeniem** (bez kolejności kresek, nacisk na czytanie);
  - dymek zamyka tap obok albo przewinięcie;
  - każde sprawdzenie zwiększa `lookups`, więc to słowo w Practice dostaje lekko wyższy priorytet w Meaning.
- **Check understanding** (na dole tekstu):
  - 3 pytania wyboru po angielsku;
  - **komplet poprawnych odpowiedzi odblokowuje tekst**: animacja stempla **懂** + holo na karcie tekstu;
  - przy błędzie podpowiedź „See line 3” i możliwość ponownej próby;
  - odblokowanie trafia do `days.texts`, a punkty za nie naliczy przyszła gamifikacja.

### 6.8 LIBRARY
- Tylko słowa z lekcji.
- **Licznik u góry:** `30 words · 4 mastered · 6 to review`.
- **Wyszukiwarka:** `PinyinInput` w trybie `word`, ograniczony do biblioteki. Dopasowuje też **angielskie znaczenia** (podciąg).
- **Sortowanie** (chipy): **Weakest first** (domyślne) · Strongest first · Lesson · HSK · A–Z (wg pinyinu). Przy Lesson i HSK lista ma nagłówki grup.
- **Filtry:** All · Mastered · To review · New.
- **Wiersz:** hanzi z pinyinem, znaczenie, kropki żywiołów, odznaki lekcji.
- **Karta słowa** (arkusz):
  - duże hanzi (font display), pinyin, przyciski Listen / Slow, wszystkie znaczenia, HSK;
  - animacja kresek (tap powtarza);
  - **4 odznaki żywiołów** z pipsami serii i terminem następnej powtórki;
  - lista lekcji zawierających słowo;
  - przycisk **Practice this word** (mini-sesja, N = 5).

### 6.9 Settings
- **Expert mode** (ukrywa pinyin, sekcja 6.10).
- **Default session length** (10/15/20/30).
- **Theme**: Auto / Pearl (jasny) / Obsidian (ciemny).
- **Sounds** wł./wył., **Haptics** wł./wył.
- **Voice speed** (0.7–1.0).
- **Account**: Guest albo e-mail, przyciski **Create account** / **Log in** (e-mail + hasło), Log out, czas ostatniej synchronizacji.
- **Export / Import backup** (JSON).
- **About & licenses**.
- **Reset progress** (z potwierdzeniem).

### 6.10 Komponent `Hanzi` i zasady pokazywania pinyinu
- Renderowanie: `<ruby>你<rt>nǐ</rt>好<rt>hǎo</rt></ruby>`, czyli **sylaba nad każdym znakiem**. Tag `ruby` działa natywnie we wszystkich współczesnych przeglądarkach.
- Tryb ekspert: klasa `.expert` na `<body>` i reguła `rt{visibility:hidden}`. Używamy `visibility` zamiast `display:none`, żeby układ tekstu nie skakał.
- **Pinyin widać zawsze w:** karcie nowego słowa, karcie słowa w LIBRARY, dymku READ i panelu informacji zwrotnej.
- **Pinyin jest ukryty tam, gdzie zdradzałby odpowiedź** (tabela w sekcji 7).

---

## 7. Umiejętności: 5 żywiołów (五行)

| Żywioł | Kolejność | Umiejętność | Pytanie | Co widać | Forma odpowiedzi |
|---|---|---|---|---|---|
| 木 **Wood** | 1 | **Meaning** | hanzi → znaczenie | hanzi + pinyin (bez trybu eksperta); audio dopiero po odpowiedzi | Zawsze wybór z 4 |
| 金 **Metal** | 2 | **Pinyin** | hanzi → pinyin z tonem | tylko hanzi; audio dopiero po odpowiedzi | Wpisanie (`PinyinInput: pinyin`); przy słabym słowie wybór z 4 |
| 水 **Water** | 3 | **Listening** | 🔊 → hanzi | tylko dźwięk (auto + 🔊 + 🐢); opcje bez pinyinu | Wybór z 4; po pierwszym trafieniu wpisanie (`hanzi`) |
| 火 **Fire** | 4 | **Recall** | znaczenie → hanzi | tylko angielskie znaczenie | Wpisanie (`hanzi`); przy słabym słowie wybór z 4 + pinyin jako podpowiedź |
| 土 **Earth** | 5 | **Writing** | 🔊/znaczenie → rysowanie | – | **Po MVP** (zakładka WRITE, Hanzi Writer quiz) |

- Wszystkie umiejętności są zdefiniowane w **jednym miejscu**: stała `SKILLS` w `quiz.js` (nazwa, żywioł, znak, kolory, kolejność, formy odpowiedzi).
- Elementy są **niezależne**, nie są to kolejne poziomy. Poziom słowa wyliczamy jako liczbę odblokowanych elementów.
- **Pełna maestria (holo) = komplet *dostępnych* umiejętności.** W MVP to 4 z 4.

---

## 8. Algorytm nauki (`quiz.js`)

### 8.1 Stałe (na górze pliku, łatwe do strojenia)
```js
STREAK_TO_UNLOCK = 3      // 3 poprawne z rzędu odblokowują element
NEW_PER_SESSION  = 3      // maks. nowych słów (kart nowego słowa) na sesję
INTERVALS = [1,3,7,14,30,60]   // dni powtórek dla pudełek 0–5 po odblokowaniu
RETRY_GAP = 3             // po błędzie to samo pytanie wraca po 3 pytaniach
WEAK = 2                  // lapse ≥ 2 → słowo „słabe”
```

### 8.2 Jednostka nauki
Jednostka to **para (słowo, umiejętność)**, np. (好, Pinyin). Każda para ma własny stan (sekcja 5.2).

### 8.3 Reguły serii i odblokowania
- **Poprawna odpowiedź w pełnej formie:**
  - `ok++`, `lapse *= 0.5`;
  - jeśli w tej sesji para jeszcze nie dostała punktu, to `s++` (**maks. 1 punkt serii na sesję**, żeby nie działała sama pamięć krótkotrwała).
- **Błąd:**
  - `s = 0`, `lapse += 1`, `bad++`;
  - jeśli element był odblokowany: **rdzewieje** (`rusty`, `box = max(0, box−2)`, powtórka jutro). **Odblokowania nigdy nie tracimy**, element tylko blednie.
- **Odblokowanie:** `s` osiąga 3 → `u = now`, `box = 0`, `due = +1 dzień` → celebracja.
  - **Trzeci punkt wymaga pełnej formy odpowiedzi** (wpisywania tam, gdzie ono istnieje). Trafienie w formie wyboru zatrzymuje serię na 2, a następnym razem pytanie przyjdzie w formie wpisywania.
- **Powtórka odblokowanego elementu:**
  - poprawnie: `box++`, `due = now + INTERVALS[box]`, `rusty = false`;
  - błędnie: rdza (jak wyżej).

### 8.4 Budowanie sesji (N pytań, domyślnie 15)
1. **Pula kandydatów:** pary (słowo, umiejętność) z wybranego zakresu i trybu.
   - W Smart Mix obowiązuje **kolejność odblokowywania**: umiejętność *k* jest dostępna, gdy umiejętność *k−1* ma choć 1 poprawną odpowiedź.
   - Tryby wybrane ręcznie ignorują kolejność.
2. **Koszyki i priorytet:**

   | Koszyk | Warunek | Priorytet |
   |---|---|---|
   | A. Powtórka | odblokowane, `due ≤ teraz` (w tym rdza) | 3 + 0,3 × dni zaległości (maks. 7) |
   | B. Słabe | nieodblokowane, `lapse ≥ 1` | 2,5 + lapse |
   | C. W nauce | nieodblokowane, słowo już widziane | 2 + 0,3 × s (blisko odblokowania → trochę częściej) |
   | D. Nowe | słowo jeszcze nie widziane, najłatwiejsza umiejętność | 1,5 (maks. `NEW_PER_SESSION` słów) |
   | E. Wypełniacz | odblokowane, jeszcze nie do powtórki | 0,2 (tylko gdy pula < N) |

   Bonus +0,5 dla Meaning słów sprawdzanych w READ (`lookups`).
3. **Losowanie ważone bez zwracania** aż do N pozycji. Każda para najwyżej raz na sesję (poza ponowieniami po błędzie). Gdy pula jest mniejsza niż N, dopuszczamy powtórki.
4. **Rusztowanie dla słabych słów:** jeśli wylosowano parę słowa „słabego” (`lapse ≥ WEAK`), w 60% przypadków zamieniamy ją na **łatwiejszą umiejętność** tego słowa. Słowo, które ciągle sprawia problem, pojawia się wtedy częściej, w prostszej formie i z podpowiedziami.
5. **Ułożenie kolejności:**
   - nigdy to samo słowo dwa razy pod rząd;
   - umiejętności jednego słowa idą od łatwych do trudnych;
   - karta nowego słowa → 1–2 inne pytania → pierwsze pytanie o nowe słowo;
   - **ostatnie pytanie jest łatwe** (wysokie prawdopodobieństwo trafienia), żeby sesja kończyła się sukcesem.

### 8.5 Adaptacja w trakcie sesji
- **Błąd:**
  - para wraca po `RETRY_GAP` pytaniach w **formie ułatwionej** (wybór z 4 + podpowiedź);
  - zastępuje ostatnią zaplanowaną pozycję, więc **N się nie zmienia**;
  - maks. 1 ponowienie na parę. Przy drugim błędzie pokazujemy odpowiedź i dokładamy łatwiejszą umiejętność tego słowa.
- **Odpowiedź z pomocą** (hint, ponowienie, forma ułatwiona przy słabym słowie):
  - `ok++`, `lapse *= 0.7`;
  - **seria się nie zmienia** (ani punktu, ani zerowania).
- **Forma pytania wybierana przy jego wyświetleniu:**
  - pełna (wpisywanie), gdy słowo nie jest słabe i nie jest to ponowienie;
  - inaczej wybór z 4.
  - Meaning zawsze ma wybór z 4.
- **Podpowiedź 💡:**
  - Pinyin: odtwarza wymowę;
  - Listening: pokazuje pinyin;
  - Recall: pokazuje pierwszą sylabę pinyinu.

### 8.6 Dystraktory (błędne opcje)
- **Meaning:** znaczenia innych słów, najpierw z tej samej lekcji, potem z tego samego poziomu HSK. Pomijamy znaczenia nakładające się na poprawne (to samo pierwsze słowo).
- **Hanzi:** najpierw homofony (ten sam klucz pinyin), potem słowa tej samej długości z lekcji, potem losowe tej samej długości.
- **Pinyin:** 2 warianty **tego samego słowa ze zmienionym tonem jednej sylaby** + 1 pinyin innego słowa tej samej długości. Ćwiczy dokładnie tony.

---

## 9. Ocena odpowiedzi
- **Normalizacja pinyinu:** małe litery, bez spacji i apostrofów, `v`/`u:` → `ü`, cyfry ↔ znaki tonów, ton neutralny = brak znaku, `5` albo `0`.
- **Pinyin poprawny** = dokładna zgodność z pinyinem słownikowym (tony cytatowe).
  - Wyjątek: dla 一 i 不 akceptujemy też formy po zmianie tonu (yí/yì, bú).
  - Dobre sylaby ze złym tonem to **błąd**, ale komunikat mówi „Almost — check the tone”, a wymowa obu wersji jest do odsłuchania.
- **Hanzi:** zgodność ID słowa. Homofon z innym ID to błąd, a komunikat pokazuje znaczenie wybranego słowa.

---

## 10. Audio (`audio.js`)
1. **Kolejność źródeł:**
   - nagranie słowa z audio-cmn;
   - dla pojedynczego znaku nagranie sylaby z odpowiednim tonem;
   - dla reszty `speechSynthesis` (zh-CN).
   - **Nie sklejamy sylab w słowa**: zmiany tonów (np. nǐ hǎo → ní hǎo) brzmiałyby źle.
2. **Zdania w READ** mają gotowe nagrania głosami neuronowymi (osobny głos dla każdej postaci), generowane skryptem `npm run tts` do `public/audio/texts/`. Gdy nagrania brak, czyta najlepszy dostępny głos systemowy (preferujemy Premium/Enhanced/Google).
3. **Wolne tempo (ikona żółwia):** pliki z `playbackRate 0.75`, syntezator z `rate 0.7`. Domyślne tempo ustawia się w Settings.
4. **iOS:** audio odblokowujemy pierwszym tapnięciem. Nagranie do następnego pytania ładujemy z wyprzedzeniem.
5. **Service worker cache'uje** odtworzone nagrania, więc ćwiczenia działają offline.
6. **Dźwięki efektów generujemy w Web Audio, bez plików:**
   - poprawna odpowiedź: miękki dwudźwięk;
   - odblokowanie: wznosząca **skala pentatoniczna** (C–D–E–G–A);
   - maestria: migotliwe glissando i głuche „tuk” stempla;
   - błąd: cichy niski ton albo cisza.

---

## 11. Wygląd (`theme.css`, jedyne miejsce konfiguracji)

### 11.1 Baza: stonowany premium zen
Dokładne wartości kolorów są **tylko w `src/theme.css`**. Tu zapisujemy role:
- **Pearl (jasny)**: perłowe tło, białe karty, prawie czarny tusz, szary tekst drugorzędny, cienkie linie.
- **Obsidian (ciemny)**: obsydianowe tło, grafitowe karty, perłowy tusz.
- `--accent` = tusz (czarne pigułki w jasnym motywie, perłowe w ciemnym).
- `--ok` stonowany jadeit, `--err` stonowany cynober, `--seal` czerwień pieczęci.
- `--brand` mandarynka: **zarezerwowany i nieużywany w MVP**.
- Ikony: własna biblioteka liniowych ikon SVG w `src/lib/icons.js` (siatka 24, kreska 1,75). **Żadnych emoji w UI.**

**Fonty:**
- UI: Inter (fallback systemowy);
- nagłówki-akcenty: *Instrument Serif italic* (jak w inspiracji);
- hanzi duże: Noto Serif SC;
- hanzi w tekście: PingFang SC / Noto Sans SC (systemowe).

**Kształty i układ:**
- promienie 16 px (karty), 999 px (pigułki);
- cienie bardzo miękkie;
- dużo pustej przestrzeni.

### 11.2 Warstwa „holo”: odznaczenia mają mocno kontrastować z tłem
Tło jest spokojne właśnie po to, żeby osiągnięcia mocno się wyróżniały. Wartości: `src/theme.css`, sekcja „Achievements”.
- **Gradienty holo żywiołów** (pastelowe, opalizujące) — odznaki i karty odblokowania: 木 mięta → jadeit, 金 perła → platyna z tęczowym połyskiem, 水 peryferynka → lawenda, 火 koral → róż, 土 brzoskwinia → bursztyn.
- **Klejnoty żywiołów** (kropki postępu, pipsy) — **nasycone, kontrastowe, ostre, bez rozmycia**.
- **Maestria** — tęczowy conic-gradient, biały błysk, „diamentowe” kropki.

Klasa `.holo` składa się z warstw:
1. `conic-gradient` z paletą;
2. przesuwający się błysk (`linear-gradient`, `background-position` animowane w pętli 6 s);
3. nakładka `mix-blend-mode: color-dodge / soft-light`;
4. zmienne `--mx`/`--my` ustawiane z ruchu palca lub kursora, więc **błysk podąża za dotykiem** jak na kartach TCG.

---

## 12. Reprezentacja maestrii i mikrointerakcje (`fx.js`)

**Stany kropki żywiołu** (chipy i wiersze):

| Stan | Wygląd |
|---|---|
| Pusta | wyraźny obrys 1,5 px |
| Seria 1/3, 2/3 | pierścień wypełniony w ⅓ / ⅔ nasyconym kolorem (conic-gradient) |
| Odblokowana | klejnot: pełny, nasycony kolor żywiołu + mały biały refleks, ostra krawędź (bez poświaty) |
| Zardzewiała | przygaszony kolor z obrysem, dopóki nie powtórzysz |
| **Pełna maestria** | wszystkie 4 kropki zmieniają się w **diamenty** (biało-opalizujące romby) z przesuwającym się błyskiem — detal „max level” z gier |

**Odznaki w karcie słowa:**
- duże kółka ze znakiem **木 金 水 火** i 3 pipsami pod spodem;
- odblokowana odznaka jest holo i reaguje na dotyk.

**Słowo z pełną maestrią:**
- chip i wiersz mają **opalizujące tło (gradient) i ostrą tęczową ramkę 1,5 px** z delikatną poświatą (klasa `.mastered-box`);
- jeśli którykolwiek element zardzewieje, ramka matowieje do perłowej, dopóki go nie powtórzysz.

**Lekcja w 100% opanowana:** pasek postępu holo i pieczęć 精 na karcie lekcji.

**Mikrointerakcje:**

| Zdarzenie | Animacja | Dźwięk / wibracja |
|---|---|---|
| Poprawna odpowiedź | opcja wypełnia się jadeitem i przelatuje przez nią błysk holo (300 ms), ✓ rysuje się kreską | dwudźwięk, wibracja 10 ms |
| Błąd | delikatne drgnięcie poziome 6 px (250 ms), stonowana czerwona obwódka, poprawna opcja łagodnie się podświetla | cichy niski ton, bez wibracji |
| Punkt serii | pips wypełnia się „płynnym holo” (sprężyna) | – |
| **Odblokowanie żywiołu** | odznaka obraca się w 3D (rotateY 180°) i pokazuje stronę holo, rozbłysk ✦ (canvas-confetti), pulsujące halo, toast „水 Water unlocked” | pentatonika, wibracja `[20,40,20]` |
| **Pełna maestria** | pełnoekranowy moment ok. 1,8 s: karta słowa unosi się na środek, **rozszerza się tęczowe halo** (jak w inspiracji), iskry ✦, karta zamienia się w holo, **spada pieczęć 精** (skala 1,8 → 1, obrót −6°, ease-out-back, faktura tuszu przez filtr SVG), ekran lekko się „ugina” | glissando + „tuk”, wibracja `[30,50,80]` |
| Tekst odblokowany (READ) | stempel **懂** na karcie tekstu + holo | „tuk”, wibracja |
| Dotknięcie karty holo | błysk podąża za palcem | – |

**Uwagi:**
- iOS Safari nie obsługuje `navigator.vibrate`, więc tam efekt niesie sama animacja i dźwięk.
- `prefers-reduced-motion`: brak ruchu i iskier, holo statyczne.
- Ustawienia Sounds i Haptics wyłączają odpowiednie efekty.

---

## 13. Treści startowe (3 lekcje × 10 słów, HSK 1)

> Teksty do weryfikacji przez nauczycielkę przed publikacją. Pinyin w tekstach podajemy wg konwencji podręcznikowej: zaznaczone zmiany tonu 不/一, bez oznaczania zmiany 3-3. Imiona mają w dymku glosę „(name)”.

**Lekcja 1: Hello · 你好**
Słowa: 你, 我, 他, 她, 好, 是, 叫, 什么, 名字, 谢谢

Tekst t1 „Meeting a friend · 认识朋友”:
```
王明：你好！我叫王明。你叫什么名字？      Hello! I'm Wang Ming. What's your name?
安娜：你好！我叫安娜。                    Hello! I'm Anna.
王明：她是谁？                            Who is she?
安娜：她是我的老师。她很好。              She is my teacher. She is very nice.
王明：他呢？                              And him?
安娜：他是我的朋友，他叫大卫。            He is my friend, his name is David.
王明：谢谢！                              Thank you!
安娜：不客气。                            You're welcome.
```
Pytania:
1. What is the boy's name? → Wang Ming / David / Anna
2. Who is she? → Anna's teacher / Anna's friend / Anna's mother
3. What is the friend's name? → David / Wang Ming / Li Yue

**Lekcja 2: Family · 家**
Słowa: 爸爸, 妈妈, 女儿, 儿子, 家, 有, 几, 个, 岁, 和

Tekst t2 „Teacher Li's family · 李老师的家”:
```
王明：李老师，这是你的家吗？              Teacher Li, is this your home?
李老师：是。我有一个儿子和一个女儿。      Yes. I have a son and a daughter.
王明：儿子几岁？                          How old is your son?
李老师：他八岁，女儿五岁。                He is eight, my daughter is five.
王明：你爸爸妈妈呢？                      And your mom and dad?
李老师：他们在北京。                      They are in Beijing.
```
Pytania:
1. How many children does Teacher Li have? → Two / One / Three
2. How old is the daughter? → 5 / 8 / 10
3. Where are Teacher Li's parents? → Beijing / At home / In school

**Lekcja 3: Food & drink · 吃喝**
Słowa: 吃, 喝, 水, 茶, 米饭, 菜, 想, 喜欢, 很, 不

Tekst t3 „What do you want to eat? · 你想吃什么？”:
```
王明：安娜，你想吃什么？                  Anna, what would you like to eat?
安娜：我想吃米饭和菜。                    I'd like rice and some dishes.
王明：你喝茶吗？                          Do you drink tea?
安娜：我不喝茶，我喝水。                  I don't drink tea, I drink water.
王明：我很喜欢中国菜！                    I really like Chinese food!
```
Pytania:
1. What does Anna want to eat? → Rice and dishes / Only rice / Noodles
2. What does Anna drink? → Water / Tea / Coffee
3. What does Wang Ming like? → Chinese food / Tea / Rice

---

## 14. Konto i synchronizacja (własny serwer: PHP + MySQL)

- **Bez konta (domyślnie):** pełna aplikacja działa offline, dane są tylko na urządzeniu. Po pierwszej ukończonej sesji pojawia się delikatny baner: „Create an account to save your progress”.
- **Konto (opcjonalne):** e-mail + hasło. Po rejestracji lub zalogowaniu dane z urządzenia łączą się z danymi z bazy.
- **Baza MySQL (`api/schema.sql`):**
  ```sql
  users    (id PK, email UNIQUE, pass_hash, created)
  sessions (token_hash PK, user_id, created, last_used)   -- osobny token na każde urządzenie
  states   (user_id PK, data MEDIUMTEXT /* JSON stanu */, updated)
  ```
- **API (`api/api.php`, jeden plik):**

  | Endpoint | Działanie |
  |---|---|
  | `POST ?a=register` | `{email, password}` → tworzy konto i zwraca token |
  | `POST ?a=login` | `{email, password}` → token |
  | `POST ?a=logout` | unieważnia token |
  | `GET ?a=state` | zwraca `{data, updated}` |
  | `PUT ?a=state` | zapisuje `{data}` |

- **Bezpieczeństwo:**
  - hasła przez `password_hash` / `password_verify`;
  - token to 32 losowe bajty; w bazie trzymamy tylko jego hash SHA-256, a aplikacja wysyła go w nagłówku `Authorization: Bearer …`;
  - wszystkie zapytania przez PDO z prepared statements;
  - limit prób logowania (np. 10 na 15 min na IP lub e-mail);
  - wymuszone HTTPS, `config.php` zablokowany w `.htaccess` (lub umieszczony poza `public_html`);
  - limit rozmiaru `data` (1 MB);
  - wszystko z tej samej domeny, więc konfiguracja CORS nie jest potrzebna.
- **Przebieg synchronizacji:**
  - Start aplikacji i logowanie: pull → `merge(local, remote)` → zapis lokalny → push, jeśli coś się różni.
  - Zmiana stanu: push z opóźnieniem 5 s, a natychmiast przy `visibilitychange → hidden` i przy powrocie online.
- **Merge** (wszystko ma znaczniki czasu `t`):
  - lekcje po `id`, wygrywa nowszy `t` (usunięcia też, jako tombstone);
  - postęp per (słowo, umiejętność), wygrywa nowszy `t`;
  - `days` per dzień, maksimum pól;
  - ustawienia: nowszy `t`.
- **Kropka statusu w nagłówku:** zielona (zsynchronizowane), bursztynowa (czeka), szara (offline / bez konta).
- Eksport/import JSON zostaje w Settings jako niezależna kopia zapasowa.
- **Reset hasła e-mailem jest po MVP.** Do tego czasu dane i tak są na urządzeniu, więc nic nie przepada.

**Wymagania wobec hostingu:**
- PHP ≥ 8.0 z rozszerzeniem `pdo_mysql`;
- MySQL / MariaDB;
- **certyfikat SSL na domenie** (Let's Encrypt), bo bez HTTPS nie działa PWA;
- obsługa `.htaccess` (Apache / LiteSpeed);
- dostęp FTP, najlepiej FTPS lub SFTP.

**Wgrywanie:**
- `scripts/deploy.sh` robi `npm run build` i wgrywa `dist/` + `api/` (lftp mirror, tylko zmienione pliki);
- dane FTP i MySQL uzupełniasz sam w `.env.deploy` i `api/config.php`; oba pliki są poza repozytorium.

---

## 15. Kolejność wdrożenia

| Etap | Zakres | Gotowe, gdy |
|---|---|---|
| **M0 Szkielet** | git, Vite + Svelte + PWA, `theme.css`, `build-data.js` (słownik + audio), `deploy.sh` | Pusta aplikacja z 3 zakładkami działa na Twojej domenie (HTTPS) i instaluje się na telefonie |
| **M1 Lekcje i słownik** | `Hanzi` (`ruby`), `PinyinInput` (tryb `word`), LESSONS (akordeon, nowa lekcja, dodawanie słów), lekcje startowe, LIBRARY + karta słowa, Settings (expert, theme) | Mogę dodać lekcję, wpisać `hao`, wybrać `hǎo` → 好 i zobaczyć słowo w bibliotece |
| **M2 Practice** | `quiz.js` + testy, ekran pytania, tryby `pinyin` i `hanzi`, informacja zwrotna, podsumowanie, LEARNING MODES, długość sesji, audio | Pełna sesja 15 pytań. Seria, odblokowanie, rdza i ponowienia działają zgodnie z sekcją 8 (testy przechodzą) |
| **M3 READ** | lista tekstów, czytnik, dymek (Floating UI), przełączniki, Check understanding, `lookups` | Tekst czyta się wygodnie na telefonie, dymki są poprawne, zaliczenie odblokowuje tekst |
| **M4 Efekty** | `.holo`, kropki i odznaki, odblokowanie, maestria ze stemplem, dźwięki Web Audio, wibracje, reduced motion | Odblokowania „mega błyszczą” na tle spokojnej aplikacji |
| **M5 Konto i sync** | `schema.sql`, `api.php`, `sync.js`: rejestracja, logowanie, pull/push/merge, status, baner, eksport/import | Postęp z telefonu widać na laptopie po zalogowaniu, a bez konta wszystko działa offline |

---

## 16. Rejestr decyzji

1. Svelte 5 + Vite + JS, PWA. Hosting na własnym serwerze i domenie (FTP), konto i dane we własnym MySQL przez jeden plik `api.php`.
2. Local-first: aplikacja działa offline bez konta. Rejestracja (e-mail + hasło) jest opcjonalna i służy tylko do zapisu w bazie i synchronizacji.
3. Słownik complete-hsk-vocabulary. W UI poziomy HSK 2.0 (zgodne z HSK Standard Course), HSK 3.0 przechowywane. Tylko znaki uproszczone. ID słowa = `hanzi|pinyin`.
4. Audio: audio-cmn + `speechSynthesis`, bez sklejania sylab.
5. Pinyin nad hanzi przez natywny `<ruby>`. Tryb ekspert to jedna reguła CSS.
6. Wpisywanie: `hao` → rząd tonów (bez wyboru = ton neutralny) → **hanzi zawężone do wybranego pinyinu**. W pytaniu o pinyin zawsze 5 wariantów tonów (bez zdradzania odpowiedzi).
7. 5 żywiołów jako niezależne elementy. W MVP 4 (bez Earth/Writing). **Maestria = komplet dostępnych umiejętności.**
8. Odblokowanie = 3 poprawne z rzędu, maks. 1 punkt na sesję, trzeci punkt w pełnej formie. Błąd zeruje serię. Odblokowanego elementu nie tracimy, tylko rdzewieje (powtórki Leitnera).
9. Sesja ma stałą długość (domyślnie 15). Zmiana w Settings i w LEARNING MODES. Pasek postępu i licznik `n / N`.
10. Tooltip w READ pokazuje tylko pinyin i znaczenie.
11. Odblokowanie tekstu = komplet poprawnych odpowiedzi w Check understanding (pieczęć 懂).
12. **Gamifikacja (XP, streak, dzienny cel, osiągnięcia) jest po MVP.** MVP zapisuje dzienne podsumowania (`days`), więc XP i streak policzymy wstecz, a punkty za teksty pojawią się z gamifikacją.
13. Kolory stonowane (Pearl / Obsidian). Mandarynkowy `--brand` zarezerwowany. Odznaczenia w stylu holo według inspiracji.
14. 3 lekcje startowe z predefiniowanymi słowami i tekstami (sekcja 13). Własne lekcje są bez tekstów.
15. **Ikony:** własna spójna biblioteka liniowych ikon SVG (`src/lib/icons.js` + `Icon.svelte`), bez emoji. Przyciski audio mają jeden wspólny komponent `AudioButtons` (3 rozmiary).
16. **Zdania w READ:** gotowe nagrania głosami neuronowymi (edge-tts, Microsoft), osobny głos dla postaci. Budżet na dane i nagrania: do 300–400 MB, jeśli przynosi to korzyść.
17. **Dokumentacja:** `README.md` = mapa projektu i rejestr „single source of truth”. Przed każdym commitem: wpis w `docs/CHANGELOG.md` i `docs/LESSONS-LEARNED.md` oraz `npm run check` (pilnuje tego hook pre-commit).
