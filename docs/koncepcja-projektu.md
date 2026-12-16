# Mandarin — koncepcja projektu

> **Co i dlaczego** — cele, ekrany, zasady nauki. Opisuje stan obowiązujący; historia zmian jest w [CHANGELOG.md](CHANGELOG.md), decyzje z datami w [DECYZJE.md](DECYZJE.md).
> **Dokładne wartości** (kolory, liczby, opcje, progi, czasy, ikony) i **pełne teksty komunikatów** są tylko w plikach kodu wskazanych w [README.md](../README.md). Tu opisujemy zamysł i podajemy nazwę pliku lub stałej. Nazwy przycisków i ekranów (np. **Next**, **Update now**) służą tylko jako odniesienia.
> Kod odwołuje się do sekcji tego pliku jako „koncepcja §N” — numeracja jest stała (`npm run check` pilnuje, żeby odwołania prowadziły do istniejących sekcji).

---

## 1. Cel i zasady

- Prosta, **mobile-first** aplikacja (PWA) do nauki chińskiego. UI po angielsku, przy każdym hanzi pinyin.
- 5 zakładek: **LESSONS 课 · READ 读 · LISTEN 听 · WRITE 写 · LIBRARY 字**.
- Charakter: spokojna, premium aplikacja w stylu „zen”. Na jej tle **odznaczenia i maestria błyszczą jak holograficzne karty TCG**.
- Kod: mało plików i zależności, plik ≤ 200 linii, logika (czyste funkcje, testy) oddzielona od UI, cały wygląd w `src/styles/` (spis treści: `index.css`).

## 2. Technologia

| Warstwa | Wybór | Dlaczego |
|---|---|---|
| Frontend | Svelte 5 + Vite, JavaScript z JSDoc | Mało kodu, wbudowane animacje (kluczowe dla mikrointerakcji), mały bundle. |
| PWA | vite-plugin-pwa | Instalacja na ekranie głównym, działanie offline. |
| Hosting | Własny serwer i domena, wgrywanie przez FTP | Pliki, domena i baza w jednym miejscu. Wymaga HTTPS (PWA). |
| Konto i dane | Własny MySQL + jeden plik `api/api.php` (PHP 8, PDO) | Konto opcjonalne; bez niego wszystko działa lokalnie. |
| Testy | Vitest, tylko logika | Algorytm nauki i ocena odpowiedzi muszą być pewne; UI sprawdzamy ręcznie. |

**Local-first:** stan zapisuje się najpierw w `localStorage`, więc aplikacja działa natychmiast, offline i bez logowania. Synchronizacja to opcjonalna warstwa (§14).

## 3. Dane i biblioteki

Lista bibliotek i liczby zasobów: [README.md → Źródła danych i biblioteki](../README.md). Zasady:
- **Słownik = HSK + CC-CEDICT.** HSK (ok. 12 tys. słów, poziomy HSK 2.0 i 3.0, częstość) ładuje się od razu; reszta CC-CEDICT (ok. 105 tys.) w tle. Klasyfikatory z CC-CEDICT. Budowa: `npm run data` (szczegóły w `scripts/build-data.js`).
- **Definicje czyszczone automatycznie** (`scripts/meanings.js`): bez wymowy tajwańskiej, znaczeń tylko tajwańskich/hongkońskich, odsyłaczy i nazwisk.
- **Każde nagrane słowo ma prawdziwy lub neuronowy głos** (§10). Nagrania słów są w repozytorium.
- **Import ze zdjęcia/PDF bez płatnego AI:** OCR w przeglądarce (PaddleOCR, pliki na naszym serwerze) + tekst z PDF, dopasowanie do słownika. Cała funkcja w jednym pliku (`src/lib/import.js`), łatwa do podmiany.
- **Atrybucja:** Settings → About wymienia autorów danych (wymagają tego CC BY-SA i Arphic).

## 4. Mapa plików

Gdzie jest jaki plik: [STRUKTURA.md](STRUKTURA.md). Który plik o czym decyduje: [README.md → Single source of truth](../README.md).

## 5. Model danych

### 5.1 Słownik (tylko do odczytu)
```js
{ id:'好|hǎo', h:'好', p:'hǎo', k:'hao', m:['good','well'], l:1, l3:1, f:87, c:['个'], a:1 }
// k = pinyin bez tonów (wyszukiwanie), l/l3 = HSK 2.0/3.0, f = ranking częstości, c = klasyfikatory,
// a = źródło nagrania (1 audio-cmn, 2 nasze neuronowe, brak = sylaba lub głos systemu)
```
- **ID słowa = `hanzi|pinyin`** (行|xíng ≠ 行|háng). Tylko znaki uproszczone. W UI poziom HSK 2.0 (podręczniki HSK Standard Course).

### 5.2 Stan użytkownika (`localStorage['mandarin']`, synchronizowany)
```js
{ v:1,
  lessons:  [{ id, title, zh, words:['好|hǎo',…], text:'t1'|null, t, del? }],   // t = updatedAt, del = tombstone
  progress: { '好|hǎo': { meaning:{ s,u,box,due,ok,bad,lapse,sess,rusty,t }, pinyin, listening, recall, writing } },
  seen:{ id: ts }, lookups:{ id: n }, texts:{ t1:{ done, t } }, custom:{ id: słowo z Combine }, seals:{ id: ts },
  days:{ '2026-12-11': { ok, bad, ok_<umiejętność>, bad_<umiejętność>, unlocks, mastered, texts, x, g, t } },
  settings:{ expert, sessionLen, theme, sfx, haptics, rate, keyboard, goal, t } }
```
Pola umiejętności: `s` seria 0–3, `u` moment odblokowania, `box` pudełko Leitnera 0–5, `due` termin powtórki, `ok`/`bad` liczniki, `lapse` świeżość błędów, `sess` sesja ostatniego punktu serii, `rusty` rdza. `days` to dzienne podsumowania — z nich liczymy XP, serię i statystyki tygodnia (§12.1), także wstecz.

## 6. Ekrany i funkcje

### 6.1 Nawigacja
- Dolny pasek zakładek (strefa kciuka): Lessons 课 · Read 读 · Listen 听 · Write 写 · Library 字.
- Nagłówek: logotyp, status synchronizacji (tylko z kontem), **odznaka celu dziennego** (§12.1), ustawienia.
- Ekrany pomocnicze to **arkusze wysuwane od dołu** (Add words, Learning modes, Settings, karta słowa, Progress).

### 6.2 LESSONS (ekran główny)
1. **Niebo i powitanie** zależne od pory dnia (rano · po południu · wieczorem · noc „Still up?”): gradient nieba za górą ekranu (nagłówek aplikacji jest wtedy przezroczysty), słońce albo księżyc z poświatą o wspólnym środku, w nocy gwiazdy; małe powitanie po chińsku nad tytułem.
2. **Daily badges** — pięć odznak (木 liść · 金 chińska moneta · 水 kropla · 火 płomień · 土 sześciokątna odznaka, ta sama wielkość, `badge` w `src/styles/icons.js`; zapasowy szmaragd `BADGES.emerald`): sam obrys, a pełna odznaka w kolorze żywiołu, gdy dany żywioł został **dziś odblokowany na dowolnym słowie** (`badgesToday` w `src/lib/game.js`). Pod nimi jeden komunikat zależny od liczby (0–5) z nazwą brakujących; tapnięcie odznaki zamienia komunikat w wyjaśnienie, jak ją zdobyć.
3. **Jeden boks naraz** (zamykany „×”): wynik ostatniej sesji (do końca dnia) z rekomendacją zależną od wyniku (im słabszy wynik, tym łatwiejszy następny krok: wróć jutro → jeszcze jedna runda → Fix Mistakes → Recognize) albo — bez konta i dopiero gdy jest postęp do ochrony (`nudgeDue`) — zachęta do założenia konta, z serią dni (po zamknięciu wraca następnego dnia).
4. **REVIEW NOW** (Smart Mix, wszystkie lekcje, wybrane rodzaje pytań) i obok mały okrągły przycisk **Custom session**.
5. **Lista lekcji** (`src/lib/lessons.js`): na górze **aktywna lekcja** (czerwona gwiazdka przed tytułem, rozwinięta), pod nią kilka kolejnych zwiniętych (sam tytuł, procent, pasek, strzałka), reszta za „Show all”. Domyślnie aktywna jest najnowsza: nowa lekcja trafia na górę i staje się aktywna. **Przytrzymanie** lekcji (czas: `LESSON_LIST`) albo „Reorder lessons” w menu otwiera tryb zmiany kolejności: lekcje się lekko kołyszą, przeciąganie za uchwyt ≡ zmienia kolejność, gwiazdka wybiera aktywną (tylko jedną), nic się nie zapisuje przed „Save order”. Kolejność i aktywna lekcja synchronizują się między urządzeniami (`db.layout`).
6. **Karta lekcji** (bez numeru): tytuł EN + 中文, procent i pasek postępu, chipy słów z kropkami żywiołów. **Procent lekcji** = średnia słów; słowo: umiejętność odblokowana liczy się w pełni, nieodblokowana proporcjonalnie do serii (`wordScore` w `src/lib/stats.js`). Przy 100% pieczęć 精. Z chipami: stopka z liczbą słów i powtórek oraz przyciskiem „Review lesson”. Szczegóły: lista słów, Review this lesson, + Add words, menu (zmień nazwę, usuń słowa, zmień kolejność, usuń lekcję).
7. **+ New lesson** na końcu listy i „+” w nagłówku sekcji.

Teksty ekranu głównego (powitania, komunikaty żywiołów, zachęta do konta) i progi rekomendacji: `src/lib/messages.js` (kilka wariantów na każdy przedział wyniku, żeby się nie powtarzały; przy bezbłędnej sesji nigdy „almost”).

Postęp jest **globalny dla słowa** — słowo w dwóch lekcjach ma jeden stan.

### 6.3 New lesson / Add words
- **Type:** `PinyinInput` w trybie `word`; tap na kandydata dodaje słowo, pole czyści się do dalszego wpisywania.
- **Combine:** własna fraza ze słów słownika (药 + 单子 → 药单子). Pinyin składa się sam, znaczenie wpisuje użytkownik (`custom`).
- **Import:** zdjęcie / zrzut ekranu / PDF → **ekran przeglądu**: „N words found · X to check”, najpierw sekcja **To check** (niepewne i nieznalezione w słowniku), potem **Ready** (zaznaczone) i przycisk „Add N words”. Słowa w kolejności z książki (kolumna po kolumnie).
  - **Wiersz słownictwa** = hanzi + pinyin nad nim + angielski po prawej, do następnej kolumny (także w 2 liniach). Etykiety części mowy (n., v., adj.…) pomijane. Hanzi decyduje; pinyin i angielski rozstrzygają pomyłki OCR i potwierdzają pojedyncze znaki.
  - **PDF:** tekst czytany dokładnie; czytane są tylko strony z nagłówkiem „Key Vocabulary” (cały podręcznik może być jednym plikiem), a na nich nic poniżej „Study Boost”. Strony bez tekstu (skan) przechodzą przez OCR.
  - **Nieznane w słowniku** (天阴, 和…比): Combine z gotowymi częściami, podobne słowa (tylko gdy angielski się zgadza) albo Search (pinyin wpisany w zakładce Type). Lista przeglądu zostaje przy przechodzeniu między zakładkami.
- Słowo bez nagrania wysyła automatyczne zgłoszenie „audio” (§6.8 Report).

### 6.4 PinyinInput: QWERTY → pinyin → hanzi
- Małe litery, `v` = `ü`, cyfra 1–5 po sylabie ustawia ton, spacja/apostrof = granica sylab.
- **Dwie klawiatury** (Settings → Keyboard: Auto / Mandarin / System): **Mandarin** (własna) domyślnie w zainstalowanej aplikacji na ekranie dotykowym — podpowiedzi przyklejone nad klawiszami, systemowa klawiatura się nie pokazuje; **System** domyślnie w przeglądarce — podpowiedzi zawsze pod polem, pole przewija się na górę. Stuknięcie tonu lub kandydata nigdy nie zmienia stanu klawiatury.
- **Rząd tonów** (`hāo · háo · hǎo · hào`; brak wyboru = ton neutralny) i **rząd hanzi** (po wybraniu tonu zawężony do dokładnie tego pinyinu).

| Tryb | Gdzie | Tony | Hanzi |
|---|---|---|---|
| `word` | Add words, szukanie w LIBRARY | wymowy ze słownika | hanzi + pinyin + znaczenie (krótka lista); działają inicjały (`nh` → 你好) |
| `pinyin` | pytanie Pinyin, dyktando | zawsze 5 wariantów (nie zdradza odpowiedzi) | brak |
| `hanzi` | Listening (wpisywanie), Recall | opcjonalny filtr | bez znaczeń, wg częstości; poprawne hanzi zawsze wśród widocznych |

- **Słowa wielosylabowe:** wpisujesz całe `mifan` i stukasz tylko tony (rząd celuje w pierwszą sylabę bez tonu), pole pokazuje tony na żywo (`mǐ fàn`), ton neutralny jako kropka (`ér ·zi`). Przycisk pokazuje całą odpowiedź („Check ér zi”). Przy sprawdzaniu wpis dzielony ponownie na właściwą liczbę sylab.

### 6.5 Practice: ekran pytania
- Góra: pasek postępu, licznik `7 / 15`, zamknięcie (odpowiedzi zostają zapisane).
- Karta: żywioł + nazwa umiejętności, polecenie, bodziec (hanzi / znaczenie / dźwięk / pole do pisania), odpowiedź (4 opcje albo `PinyinInput`, albo rysowanie).
- Pomoc: Listen / Slow przy pytaniach ze słuchu, **Hint** (odpowiedź „wspomagana”, §8.5), **I don't know**. W Listening hint jest stopniowy: najpierw znaczenie, potem („More”) pinyin litera po literze, bez tonów.
- Po odpowiedzi: od razu pieczątka 对/错, pełne słowo z wymową, porównanie sylab przy błędzie w pinyinie i przycisk **Next** (poprawna) / **Continue** (błędna) — bez automatycznego przechodzenia. Tap w inną opcję pokazuje, czym ona jest. Desktop: 1–4 i Enter.
- **Karta nowego słowa** przed pierwszym pytaniem (hanzi, pinyin, znaczenie, dźwięk, kreski, Got it) — nie liczy się do N.
- **Podsumowanie:** wynik, odblokowane żywioły (holo), nowe maestrie, lista „To review”, Practice these / Done.

### 6.6 CUSTOM SESSION (arkusz)
- **Tryby nauki:** Smart Mix (domyślny, z kolejnością odblokowywania; po wybraniu rozwija listę 5 rodzajów pytań do odznaczenia — wybór jest zapamiętany i używa go też Quick start), Recognize (Meaning + Pinyin), Listen, Recall, Write, Fix Mistakes (słabe, zardzewiałe, zaległe).
- **Zakres:** All lessons albo wybrane lekcje. **Długość:** do wyboru (opcje i domyślna: `OPTIONS` i `DEFAULT_SETTINGS` w `src/lib/store.svelte.js`).

### 6.6.1 Drills (ćwiczenia dodatkowe)
W tym samym arkuszu. **Dają XP, nie zmieniają żywiołów** — algorytm maestrii zostaje czysty.
- **Match pairs** (pary hanzi ↔ znaczenie na czas), **Tones** (odsłuch → ton każdej sylaby; karty z konturem tonu na pięciolinii skali Chao), **Fill the gap** (zdanie Tatoeba z luką), **Build the sentence** (kafelki słów w kolejności), **Speed round** (runda na czas, `SPEED_SECONDS`), **Dictation** (słowo ze słuchu → pinyin z tonami).

### 6.7 READ
Na górze READ, LISTEN i WRITE ten sam boks sesji jednego trybu (`src/ui/ModeTile.svelte`): READ — Recognize (木 Wood + 金 Metal), LISTEN — Listen (水 Water), WRITE — Write from memory (土 Earth); z liczbą słów, które mają te żywioły.

- Lista tekstów: tytuł, lekcja, procent znanych słów (słowa z odblokowanym Meaning; `textKnown` w `src/lib/stats.js`), pieczęć 懂 po zaliczeniu.
- Czytnik: linie ze słowami w `Hanzi` (pinyin nad znakami), przełączniki Pinyin / Translations, przy linii odsłuch i tłumaczenie, słowa z lekcji podkreślone (holo przy maestrii).
- Tap na słowo: dymek z pinyinem i znaczeniem; liczy się do `lookups` (wyższy priorytet w Meaning).
- **Check understanding:** pytania o fabułę; komplet poprawnych odblokowuje tekst (stempel 懂), przy błędzie podpowiedź, w której linii szukać.

### 6.7.1 LISTEN
- **Passive listening:** słowa z biblioteki w pętli, najsłabsze pierwsze (słowo → pauza → wolniej + znaczenie). Bez XP. Na iPhonie działa przy włączonym ekranie.
- **Dictation** i **Tones** (z §6.6.1).
- **Stories:** teksty z READ czytane linia po linii z podświetleniem (karaoke); przełączniki Text / Pinyin / Translation / Slow; tap w linię = start od niej.

### 6.7.2 WRITE
- **Write from memory:** sesja umiejętności Writing (odblokowuje 土 Earth).
- **Stroke trainer:** każdy znak z biblioteki w 3 krokach: Watch → Trace → From memory (bonusowe XP: `TRAINER_XP` w `src/lib/game.js`; to ćwiczenie z pomocą, więc nie daje kropek 土 Earth — te daje Write from memory; nieudana próba nie szkodzi).
- **Tolerancja:** znak jest zaliczony, gdy pomyłki dotyczą najwyżej części jego kresek (`WRITE_MISTAKE_SHARE`, `writeAllowance` w `src/lib/quiz.js`) — kciuk jest gruby; pod polem licznik pomyłek.
- Pole to **田字格**; rysowanie nie przewija strony.

### 6.8 LIBRARY
- Tylko słowa z lekcji. Licznik słów, maestrii i słów do powtórki (do powtórki: `needsReview`, kolejność „Weakest/Strongest first”: `wordStrength` — oba w `src/lib/stats.js`).
- Wyszukiwarka (`PinyinInput: word` + angielskie znaczenia). Sortowanie: Weakest first · Strongest first · Lesson · HSK · A–Z. Filtry: All · Mastered · To review · New.
- **Karta słowa:** hanzi, pinyin, Listen / Slow, znaczenia, HSK, animacja kresek, **5 odznak żywiołów** z pipsami serii i terminem powtórki, Practice this word; **Measure word**, **Characters** (budowa znaku), **Examples** (zdania Tatoeba) — tylko w karcie, nigdy w trakcie nauki; **Report a problem** (brak audio, złe audio, pinyin, znaczenie, inne → kolejka na urządzeniu → `api.php`, tabela `reports`; odczyt z kluczem `admin_key`).

### 6.9 Settings
**Aktualizacje:** aplikacja sprawdza nową wersję przy każdym powrocie na ekran i regularnie w tle (`src/lib/update.js`); gdy jest gotowa — czerwona kropka na ikonie ustawień i u góry Settings komunikat z przyciskiem **Update now** (bez automatycznego przeładowania, które przerwałoby sesję). Na dole numer wersji.

Expert mode, długość sesji i cel dzienny XP (opcje: `OPTIONS`), motyw (Auto / Pearl / Obsidian), dźwięki, wibracje, tempo głosu, klawiatura, konto, kopia zapasowa JSON, About & licenses, reset postępu.

### 6.10 Komponent `Hanzi` i pinyin
- `<ruby>你<rt>nǐ</rt>好<rt>hǎo</rt></ruby>` — sylaba nad każdym znakiem.
- Expert mode: `rt { visibility: hidden }` (układ nie skacze).
- Pinyin zawsze widać w karcie nowego słowa, karcie słowa, dymku READ i informacji zwrotnej; ukryty tam, gdzie zdradzałby odpowiedź (§7).

## 7. Umiejętności: 5 żywiołów (五行)

| Żywioł | Umiejętność | Pytanie | Co widać | Odpowiedź |
|---|---|---|---|---|
| 木 Wood | Meaning | hanzi → znaczenie | hanzi + pinyin; audio po odpowiedzi | wybór z 4 |
| 金 Metal | Pinyin | hanzi → pinyin z tonem | tylko hanzi | wpisanie; przy słabym słowie wybór z 4 |
| 水 Water | Listening | dźwięk → hanzi | tylko dźwięk | wybór z 4, po pierwszym trafieniu wpisanie |
| 火 Fire | Recall | znaczenie → hanzi | tylko znaczenie | wpisanie; przy słabym słowie wybór z 4 + pinyin |
| 土 Earth | Writing | znaczenie + pinyin + dźwięk → rysowanie | znaczenie, pinyin, audio | rysowanie palcem (kolejność i kierunek kresek); Hint = kontur |

- Definicja w jednym miejscu: `SKILLS` w `src/lib/quiz.js`. Kolejność w tabeli = kolejność odblokowywania w Smart Mix.
- **Nazwy w aplikacji (angielski UI):**
  - **skill** — to, co ćwiczysz na słowie (Meaning, Pinyin, Listening, Recall, Writing); zbiera **dots** (0–3);
  - **element** — symbol i kolor umiejętności (木 Wood …); „element unlocked” = umiejętność odblokowana na słowie (3 dots);
  - **daily badge** — odznaka na ekranie głównym: jedna na element i dzień, zdobyta przez odblokowanie tego elementu na dowolnym słowie;
  - **mastery** — wszystkie 5 elementów odblokowanych na słowie (holo).
- Żywioły są **niezależne** (nie poziomy). **Maestria (holo) = 5/5.**

## 8. Algorytm nauki (`src/lib/quiz.js`)

### 8.1 Stałe
Na górze `quiz.js` (seria do odblokowania, nowe słowa na sesję, interwały powtórek, odstęp ponowienia, próg „słabego” słowa, limit pomyłek przy pisaniu). Wartości tylko tam.

### 8.2 Jednostka nauki
Para **(słowo, umiejętność)** z własnym stanem (§5.2).

### 8.3 Reguła kropek i odblokowania (źródło dla kodu)
Ta sekcja jest **źródłem reguły**; kod tylko ją wykonuje: `applyAnswer` w `src/lib/quiz.js` (stan i powód), `dotNote` w `src/lib/messages.js` (tekst pod odpowiedzią), `badgesToday` w `src/lib/game.js` (daily badges). Zmiana reguły zaczyna się tutaj, potem kod i testy (`tests/quiz.test.js`).

1. **Jedna reguła w każdej sesji** — Review now, Review lesson, Custom session, Practice this word, boksy READ / LISTEN / WRITE. Każda odpowiedź przechodzi przez `applyAnswer`.
2. **Kropka:** poprawna odpowiedź **bez pomocy** dodaje 1 kropkę umiejętności tego słowa (`s++`, `ok++`, `lapse *= 0.5`) — **najwyżej 1 na sesję** (`sess`). Nie na dzień: kilka sesji jednego dnia może dać kilka kropek.
3. **Bez kropki:** odpowiedź z podpowiedzią, ponowienie po błędzie w tej samej sesji, druga poprawna odpowiedź w tej sesji. Trener kresek w WRITE daje tylko XP.
4. **Ostatnia kropka** umiejętności z wpisywaniem (Pinyin, Listening, Recall) wymaga **wpisanej** odpowiedzi, nie wybranej.
5. **Błąd:** kropki od zera (`s = 0`), `lapse += 1`, `bad++`. Odblokowana umiejętność **rdzewieje** (pudełko w dół, szybka powtórka) — **odblokowania nigdy nie tracimy**.
6. **Odblokowanie:** `STREAK_TO_UNLOCK` kropek (stała na górze `quiz.js`) → element odblokowany na słowie, celebracja. Powtórka odblokowanego: dobrze → pudełko + 1 i dłuższy interwał, rdza znika; źle → rdza.
7. **Informacja:** pod każdą odpowiedzią widać, co się stało z kropką i kiedy następna (powód: `ev.why` / `ev.reset`).
8. **Daily badge:** element odblokowany **dziś** na dowolnym słowie (moment `u`). Jeden na element i dzień, niezależnie od liczby słów.
9. **Gdzie padają pytania umiejętności:** boks trybu (READ → Meaning + Pinyin, LISTEN → Listening, WRITE → Writing) zawsze; Smart Mix (Review now, Review lesson, Practice this word) dopiero gdy słowo ma pierwsze trafienie poprzedniej umiejętności (§8.4 pkt 1) i tylko te typy pytań, które są zaznaczone w Custom session. Najszybsza droga do elementu od zera: 3 sesje jego boksu.

### 8.4 Budowanie sesji (N pytań)
1. Pula par z zakresu i trybu; w Smart Mix umiejętność *k* dostępna po pierwszym trafieniu *k−1*.
2. Koszyki: **A** powtórki (zaległe, w tym rdza) · **B** słabe · **C** w nauce (bliżej odblokowania = częściej) · **D** nowe (limit na sesję) · **E** wypełniacz. Bonus dla Meaning słów sprawdzanych w READ.
3. Losowanie ważone bez zwracania; każda para raz na sesję (poza ponowieniami).
4. Słabe słowo często dostaje łatwiejszą umiejętność.
5. Kolejność: nigdy to samo słowo dwa razy pod rząd, od łatwych do trudnych, karta nowego słowa → 1–2 inne pytania → pytanie o nowe słowo, **ostatnie pytanie łatwe**.

### 8.5 Adaptacja w trakcie sesji
- Błąd: para wraca po kilku pytaniach w formie ułatwionej, zastępując ostatnią pozycję (**N się nie zmienia**); maks. 1 ponowienie.
- Odpowiedź z pomocą (hint, ponowienie, forma ułatwiona): `ok++`, seria bez zmian.
- Forma: pełna, gdy słowo nie jest słabe i to nie ponowienie; inaczej wybór z 4. Hint: Pinyin → wymowa, Listening → znaczenie, potem litery pinyinu, Recall → pierwsza sylaba, Writing → kontur.

### 8.6 Dystraktory
- Meaning: znaczenia słów z lekcji, potem z poziomu HSK; bez nakładających się i „zdradzających” opisów.
- Hanzi: homofony, potem słowa tej samej długości.
- Pinyin: 2 warianty tonów tego samego słowa + 1 inne słowo.

## 9. Ocena odpowiedzi
- Normalizacja pinyinu: małe litery, bez spacji, `v`/`u:` → `ü`, cyfry ↔ znaki, ton neutralny = bez znaku / 5 / 0.
- Pinyin poprawny = zgodny ze słownikiem (tony cytatowe); 一 i 不 także po zmianie tonu. Dobre sylaby ze złym tonem = błąd z komunikatem o tonie.
- Hanzi: zgodność ID słowa; homofon = błąd z pokazaniem jego znaczenia.

## 10. Audio (`src/lib/audio.js`)
- **Kolejność źródeł:** nagranie audio-cmn (CDN) → nasze nagranie neuronowe (serwer) → nagranie sylaby (pojedynczy znak) → głos systemu. **Nie sklejamy sylab** (zmiany tonów brzmiałyby źle).
- Zdania READ: nagrania neuronowe, osobny głos dla postaci. Zdania przykładowe: głos systemu.
- Wolne tempo: wolniejsze nagranie i syntezator (`SLOW` w `src/lib/audio.js`). Domyślne tempo w Settings.
- Service worker cache'uje odtworzone nagrania (offline).
- **Dźwięki efektów w Web Audio, bez plików:** poprawna — dwudźwięk; odblokowanie — skala pentatoniczna; maestria — glissando + „tuk” stempla; błąd — cichy niski ton.

## 11. Wygląd (`src/styles/`)

### 11.1 Baza: stonowany premium zen
- **Pearl** (jasny): perłowe tło, białe karty, prawie czarny tusz. **Obsidian** (ciemny): obsydian, grafit, perłowy tusz.
- `--ok` jadeit, `--err` cynober, `--seal` czerwień pieczęci, `--brand` mandarynka (zarezerwowany).
- Fonty: Inter (UI), Instrument Serif italic (akcenty), Noto Serif SC (duże hanzi), systemowe hanzi w tekście.
- Ikony: własna liniowa biblioteka (`src/styles/icons.js`), **bez emoji**.

### 11.2 Warstwa „holo”
Tło jest spokojne, żeby osiągnięcia mocno się wyróżniały.
- **Żywioły = klejnot, jeden system.** Każdy żywioł ma **jeden kolor bazowy** (`--{el}-c`, osobno dla Pearl i Obsidian), a z niego skala: jasna faseta `--{el}-l` · baza · głęboki cień `--{el}-d` · gradient klejnotu `--{el}` (jasny → baza → głęboki). Wszystkie miejsca biorą z tej skali: kropki pod słowami, daily badges, paski celności, krążki na karcie słowa, karty „Unlocked”. Na klejnocie tekst biały (`--on-gem`). Definicja: `src/styles/colours.css`.
- **Maestria** — tęczowy conic-gradient, diamentowe kropki; jedyne miejsce z tęczą, żeby odróżniała się od pojedynczych żywiołów.
- `.holo`: gradient + przesuwający się błysk + błysk podążający za palcem (`--mx`/`--my`); nakładka color-dodge tylko na tęczy (klejnoty ustawiają `--holo-dodge: 0`). Na tęczy tekst i ikony ciemne (`--on-holo`).

## 12. Maestria i mikrointerakcje

Kto za co odpowiada: **kiedy i jak świętujemy** (tekst toastu, dźwięk + wibracja, kolejność ekranów końca sesji, opóźnienia) — `src/lib/rewards.js`; **dźwięki, iskry, holo** — `src/lib/fx.js`; **wibracje** — `src/lib/haptics.js`; **tempo ruchu i animacje** — `src/styles/motion.css`.

| Stan kropki | Wygląd |
|---|---|
| Pusta | wyraźny obrys |
| Seria 1/3, 2/3 | pierścień wypełniony w ⅓ / ⅔ |
| Odblokowana | klejnot w kolorze żywiołu z refleksem |
| Zardzewiała | patyna: kolor żywiołu zmieszany z rdzą (`--rust-tint`) |
| **Maestria** | 5 diamentów (biało-opalizujące romby) z błyskiem |

- Słowo z maestrią: opalizujące tło i tęczowa ramka (`.mastered-box`, statyczna, żeby rzędy słów przewijały się płynnie); rdza matowi ramkę. Lekcja 100%: pasek holo i pieczęć 精.
- Karta słowa: odblokowany żywioł = krążek holo z wyraźnym, pogrubionym znakiem (nad warstwami holo). Zardzewiały = krążek w patynie z **pęknięciem** przez pieczęć; zardzewiała maestria pęka też pieczęć 精. Pęknięcie znika po powtórce.

| Zdarzenie | Animacja | Dźwięk / wibracja |
|---|---|---|
| Poprawna | błysk holo na opcji, ✓ | dwudźwięk, krótka wibracja |
| Błąd | drgnięcie, czerwona obwódka, poprawna opcja podświetlona | niski ton |
| Odblokowanie (w trakcie) | linia pod odpowiedzią „火 Fire unlocked” | pentatonika, wibracja |
| Odblokowanie i maestria (koniec sesji) | ekrany §12.2 | „pop” przy każdej karcie; maestria: glissando + „tuk”, iskry |
| Tekst zaliczony | stempel 懂 | „tuk”, wibracja |

- `prefers-reduced-motion`: bez ruchu i iskier. Settings wyłącza dźwięki i wibracje.
- **iOS:** Web Audio odblokowane przy każdym dotknięciu, tryb `playback` (efekty grają przy wyciszeniu). Wibracje tylko przez natywny przełącznik pod palcem — jedno tyknięcie w chwili stuknięcia (bez wzorów i opóźnień); wzory działają na Androidzie.

### 12.1 Gamifikacja (`src/lib/game.js`)
Liczona z `days` i `progress` — działa wstecz i łączy się między urządzeniami.
- **XP:** poprawna odpowiedź, odblokowanie, maestria, zaliczony tekst, ćwiczenia spoza żywiołów (wartości w `XP`).
- **Cel dzienny** (do wyboru w Settings): **odznaka-klejnot w nagłówku** wypełnia się od dołu opalizującym gradientem, po osiągnięciu celu staje się holo; po osiągnięciu toast w Drills, trenerze WRITE i READ; w sesji zamiast toastu linia „Daily goal reached” w podsumowaniu (§12.2). Dzień z celem dostaje `g: 1`.
- **Seria:** dni z rzędu z celem; dziś liczy się po osiągnięciu celu; opuszczony dzień kończy serię (bez mrożenia).
- **Progress** (tap w odznakę): duża odznaka i seria; **ten tydzień** (pon–niedz, od poniedziałku od zera): 7 kwadratów aktywności (holo = cel osiągnięty, poniżej 3 odcienie tuszu) i celność każdej umiejętności; **od początku:** XP, słowa nauczone, żywioły, maestrie, zebrane dzienne odznaki (`dailyBadges`: jedna na dzień i żywioł); kolekcja 12 pieczęci 印.
- **Pieczęcie** (lista w `SEALS`): przyznawane na końcu sesji z toastem; zdobyte wstecz — po cichu przy starcie.
- Bez rankingów i rywalizacji.

### 12.2 Koniec sesji (źródło dla kodu)
Każde osiągnięcie świętujemy **raz, z pełną oprawą, na końcu sesji**. W trakcie sesji odblokowanie daje tylko dźwięk i linię pod odpowiedzią; cel dnia nie przerywa sesji toastem. Kolejność i zasady: `revealSteps` w `src/lib/rewards.js`; napisy z puli: `cheer` w `src/lib/messages.js`.
1. **Kolejność:** mniejsze nagrody najpierw, największa na końcu — ekran żywiołów → ekrany maestrii → podsumowanie. Ekran pokazuje się tylko wtedy, gdy ma co pokazać (bez zdobyczy od razu podsumowanie). Tak samo po każdej sesji (Review now, Review lesson, Practice this word, Custom session, boksy WRITE / LISTEN / READ).
2. **Ekran żywiołów** (`RevealElements.svelte`): jasna scena (Pearl biała, Obsidian grafitowa z poświatą). Od góry: UNLOCKED → *Elements* → „You've unlocked N new elements” → karty → napis z puli → przycisk. Karty **zawsze pogrupowane po żywiole** („Fire ×2”, słowa pod spodem), więc najwyżej 5, w wachlarzu; gradient klejnotu żywiołu (§11.2). Żywioł, który domknął maestrię, też tu jest. Karty wyskakują (bez obrotu i wysuwania), środkowa ostatnia.
3. **Ekran maestrii** (`RevealMastery.svelte`): nocna scena w obu motywach — zarezerwowana dla maestrii. Od góry: UNLOCKED → *Mastery* → „New word mastered” → opalizująca karta słowa (hanzi z pinyinem, znaczenie, 5 diamentów, pieczęć 精) → napis z puli → przycisk. Po jednym słowie z licznikiem „1 / 3” i „Skip”.
4. **Tempo:** pierwsze tapnięcie kończy animację, drugie (albo przycisk) przechodzi dalej. Przy „Ogranicz ruch” karty stoją od razu. Nagrody są zapisane przed pokazem — zamknięcie aplikacji niczego nie odbiera.
5. **Podsumowanie** (`Summary.svelte`): pierścień wyniku z werdyktem (`verdict`, ten sam co na ekranie głównym), XP z „Today’s goal: X / Y” i paskiem, „Daily goal reached · N-day streak” gdy ta sesja domknęła cel, daily badges zebrane w tej sesji wymienione z nazwy („Daily badge earned: Earth” — jedna na żywioł dziennie, więc bez liczenia), potem **skróty** — Unlocked (kafelki po żywiole) i Mastered (słowo z 5 błyszczącymi po kolei diamentami); tapnięcie skrótu pokazuje ten ekran jeszcze raz. Dalej To review z liczbą pomyłek i przyciski PRACTICE THESE (gdy są błędy) · DONE. Pieczęcie 印 pojawiają się dopiero tu.

## 13. Treści startowe
- Lekcje startowe ze słowami HSK 1 (`src/lib/starter.js`) i teksty READ (`src/lib/texts.js`).
- Każdy tekst to krótka historia z **fabułą i zwrotem akcji**: słowa lekcji + kilka nowych z glosą; pytania sprawdzają zrozumienie fabuły.
- Pinyin wg konwencji podręcznikowej (zaznaczone zmiany tonu 不/一, bez 3-3). Imiona z glosą „(name)”. Każda postać ma własny głos (`scripts/build-tts.js` → `VOICES`).

## 14. Konto i synchronizacja (PHP + MySQL)
- **Bez konta:** pełna aplikacja offline, dane na urządzeniu. **Konto (opcjonalne):** e-mail + hasło; po zalogowaniu dane z urządzenia łączą się z bazą.
- Baza: `api/schema.sql` (users, sessions — token na urządzenie, states — JSON stanu, reports). API: `api/api.php` (register, login, logout, state GET/PUT, report, reports dla właściciela).
- **Bezpieczeństwo:** `password_hash`, token 32 bajty (w bazie tylko SHA-256), prepared statements, limit prób logowania, HTTPS, `config.php` zablokowany, limit rozmiaru danych.
- **Synchronizacja:** przy starcie i logowaniu pull → merge → push; zmiany push z krótkim opóźnieniem i natychmiast przy zamknięciu lub powrocie online.
- **Merge** (znaczniki `t`): lekcje po `id` (nowszy wygrywa, usunięcia jako tombstone), postęp per (słowo, umiejętność), `days` — maksimum każdego pola, ustawienia — nowszy.
- Kopia JSON w Settings niezależna od konta. Reset hasła e-mailem — na później.
- **Hosting:** PHP ≥ 8 z `pdo_mysql`, MySQL/MariaDB, SSL, `.htaccess`, FTP (najlepiej FTPS). Instrukcja wgrania: `docs/DEPLOY.local.md` (tylko lokalnie).
