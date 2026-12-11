# Mandarin — pomysły na później

> Rzeczy, których **nie** robimy w MVP. Zakres MVP opisuje [plan-wdrozenia.md](plan-wdrozenia.md).
> Kolejność w sekcjach = sugerowany priorytet.

---

## 1. Gamifikacja

MVP zapisuje już dzienne podsumowania (`days`: ok, bad, unlocks, mastered, texts). Dzięki temu wszystko poniżej da się **policzyć wstecz** od pierwszego dnia nauki.

- **XP:**
  - +1 za poprawną odpowiedź;
  - +5 za odblokowanie żywiołu;
  - +20 za słowo z pełną maestrią;
  - +10 za odblokowany tekst w READ (odroczona nagroda z MVP).
- **Daily goal:** 20 / 50 / 100 XP do wyboru. Pierścień w nagłówku wypełnia się jak rozlewający się tusz, a po osiągnięciu celu zmienia się w holo z rozbłyskiem ✦.
- **Daily streak:** liczba dni z rzędu z osiągniętym celem, ikona 🔥 w nagłówku. **1 zamrożenie na tydzień**, żeby jeden opuszczony dzień nie kasował serii.
- **Progress tracker:**
  - heatmapa z 12 tygodni (w stylu GitHuba);
  - liczniki: słowa widziane, odblokowane żywioły, słowa z maestrią;
  - celność per umiejętność (np. Pinyin 72%, Listening 88%).
- **Achievements jako kolekcja pieczęci 印**, ok. 10–12 sztuk:
  - 开始 pierwsze słowo
  - 坚持 7 dni z rzędu
  - 金字 pierwsze słowo z maestrią
  - 百字 100 słów
  - 完美 sesja bez błędu
  - 读者 wszystkie teksty odblokowane
  - 五行 pierwszy komplet 5 żywiołów (po WRITE)
  - 夜猫子 sesja po północy
- **Bez rankingów i rywalizacji.** Aplikacja jest dla jednej osoby i ma zachować spokojny, zen charakter.

---

## 2. Nowe typy pytań i ćwiczeń
- **Uzupełnianie luki w zdaniu:** zdanie z luką i wybór lub wpisanie brakującego słowa (kontekst gramatyczny).
- **Układanie słów w zdanie:** kafelki do przeciągania w poprawnej kolejności.
- **Dopasowywanie par na rozgrzewkę:** 5 hanzi ↔ 5 znaczeń (albo hanzi ↔ pinyin) na czas. Szybki start sesji.
- **Rozpoznawanie tonu ze słuchu:** 🔊 → ton 1/2/3/4/neutralny, z wykresem konturu tonu (sekcja 9).
- **Rozumienie zdania ze słuchu:** 🔊 całe zdanie → znaczenie (jest w narzędziu z HSK.html).
- **Speed round 60 s:** jak najwięcej odpowiedzi w minutę.
- **Ciekawostki o znakach:** pytania o radykał lub liczbę kresek (jest w HSK.html). Raczej jako zabawa niż umiejętność.
- **Wymowa:** rozpoznawanie mowy (Web Speech Recognition zh-CN). Działa tylko w Chrome, więc jako eksperyment.

---

## 3. Zakładka WRITE i żywioł 土 Earth
- **Hanzi Writer w trybie quizu:** użytkownik rysuje kreski palcem, biblioteka sprawdza kolejność i kierunek, przy błędach podpowiada.
- Umiejętność **Writing** (🔊 lub znaczenie → narysuj znak) staje się 5. żywiołem.
- **Do decyzji przy wdrożeniu:** co ze słowami, które mają już maestrię 4/4? Propozycja: zostają holo, ale dostają znacznik „New element available” i delikatną ramkę Earth do zdobycia. Bez cofania nagrody.
- Ćwiczenie swobodne: pisanie znaków z lekcji na siatce 田字格.

---

## 4. Zakładka LISTEN
- Słuchanie całych tekstów z READ z podświetlaniem bieżącego zdania (karaoke).
- Dyktando: 🔊 zdanie → wpisanie przez `PinyinInput`.
- Tryb pasywny „w tle”: odtwarzanie słów lekcji (hanzi → pauza → znaczenie EN), np. w drodze.
- ~~Neuronowy TTS dla czytanek~~ — zrobione w MVP (`npm run tts`, edge-tts). Na później: te same głosy dla **słów spoza audio-cmn** oraz dla własnych tekstów użytkownika; przy publicznym, komercyjnym wydaniu przejście na płatne API (Azure/Google) z jasną licencją.

---

## 5. Treści i słownik
- **Teksty do własnych lekcji:** generowanie przez model językowy (np. Claude API) z warunkiem „HSK1 + słowa tej lekcji”. Wymaga endpointu w `api.php` (klucz API zostaje na serwerze, nie trafia do przeglądarki).
- **CC-CEDICT** (ok. 120 tys. haseł, ładowany dopiero gdy potrzebny) do słów spoza HSK, plus możliwość ręcznego dodania własnego hasła (hanzi + pinyin + znaczenie).
- **„+ Add to lesson” w dymku READ:** dodanie nieznanego słowa z tekstu do lekcji jednym tapnięciem.
- **Słowo dnia z historią:** rozkład znaku na komponenty i etymologia z Make Me a Hanzi (np. 好 = 女 + 子).
- **Rozkład na komponenty w karcie słowa** oraz dystraktory „podobnie wyglądające” (wspólny komponent).
- Automatyczna segmentacja dowolnych tekstów: `Intl.Segmenter('zh', {granularity:'word'})` albo dopasowanie najdłuższego słowa ze słownika. Ok. 90–95% trafności, więc z możliwością ręcznej korekty.
- Przełącznik znaków tradycyjnych.
- Przełącznik poziomów HSK 2.0 ↔ 3.0 w UI.

---

## 6. Algorytm
- Zamiana pudełek Leitnera na **FSRS** (biblioteka ts-fsrs). Dokładniejsze planowanie powtórek, gdy słów będą setki.
- Statystyki „najtrudniejszych” słów i par mylonych ze sobą (np. 买/卖) z dedykowanym ćwiczeniem kontrastowym.

---

## 7. Marka i wygląd
- **Nazwa „Mandarin” + logomark mandarynki.** Wariant kolorystyczny: biel + nasycony pomarańcz (`--brand: #FF7A1A`, już zarezerwowany w `theme.css`). Zmiana jednego tokenu `--accent`.
- Pełna elegancka wersja obsydian + perła + platyna jako osobny motyw premium.
- Opcjonalne **kolory tonów** (stonowane, np. 1 czerwony, 2 pomarańczowy, 3 zielony, 4 niebieski).
- Holo reagujące na **przechylenie telefonu** (DeviceOrientation; na iOS wymaga zgody użytkownika).
- Font kaligraficzny (楷体, styl kai) do dużych znaków jako opcja.

---

## 8. Konto i dzielenie się
- **Reset hasła e-mailem** (link z jednorazowym tokenem, wysyłka przez SMTP hostingu).
- Logowanie przez Google (OAuth).
- Udostępnianie lekcji linkiem (np. nauczyciel → uczniowie).
- Synchronizacja w czasie rzeczywistym między urządzeniami zamiast okresowego pull/push.

---

## 9. Inspiracje z narzędzia nauczycielki (HSK.html)

1. **Siatka 田字格 pod hanzi.** Czerwonawa siatka ćwiczeniowa (krzyż i przekątne) za znakiem w pytaniach i na karcie słowa. To 3 linie CSS, wygląda autentycznie i „zeszytowo”, i pomaga widzieć proporcje znaku. Dobrze pasuje do stylu zen.
2. **Wykres konturu tonu** (skala wysokości 1–5: 55, 35, 214, 51). Mała ikona SVG przy każdej opcji w rzędzie tonów `PinyinInput` i w informacji zwrotnej. Ton staje się widoczny, a nie tylko zapamiętany. Do tego przycisk **„Compare”**: odtwarza po kolei twoją wersję i poprawną.
3. **Dwujęzyczne mikro-etykiety EN · 中文** (np. „Next · 下一题”, „Home · 首页”). UI zostaje angielskie, ale drobne chińskie podpisy uczą słownictwa przy okazji. Najlepiej jako opcja w ustawieniach.
4. **Import listy słów przez wklejenie** w formacie `你好 | ni3 hao3 | hello` (lub samo hanzi, wtedy pinyin i znaczenie biorą się ze słownika). Pozwala wkleić listę od nauczycielki w kilka sekund. Rozszerzenie: gotowe **lekcje z HSK Standard Course** do dodania jednym tapnięciem (po uzgodnieniu z nauczycielką).
5. **Raport dla nauczyciela:** po sesji przycisk „Copy report” z tekstem do wklejenia w komunikator (data, zakres, wynik per umiejętność, słowa do powtórki). Zamyka pętlę uczeń ↔ nauczyciel.

Drobne rzeczy z HSK.html, które **już weszły do MVP** (plan-wdrozenia.md):
- odtwarzanie wymowy dopiero po odpowiedzi w pytaniach o pinyin i znaczenie;
- dystraktory pinyinu jako warianty tonów tego samego słowa;
- przycisk „Slower”;
- skróty klawiszowe 1–4;
- nagrania sylab dla pojedynczych znaków.
