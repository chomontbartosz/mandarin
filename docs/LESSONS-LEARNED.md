# Lessons learned

Lista wniosków z błędów znalezionych podczas budowy i testów, **od najważniejszych**. Każdy punkt to zasada, a po niej krótki przykład i wersja, w której to się zdarzyło. Szczegóły napraw: [CHANGELOG.md](CHANGELOG.md).

**Jak dopisywać (przy każdym commicie, README §4):** nowy błąd → nowy punkt w miejscu odpowiadającym jego wadze albo przykład dopisany do istniejącej zasady; nic nowego → tylko data poniżej.

Ostatnia aktualizacja: 2026-12-16 (0.5.9)

## Proces
1. **Zasada bez automatycznego strażnika zostanie złamana.** Każdy typ błędu z audytu zamieniamy w regułę `npm run check`, zanim uznamy go za naprawiony. Kolory wpisane w 9 komponentach mimo zasady (0.2.0); nowe reguły od razu znalazły 9 kolejnych duplikatów (0.4.4); reguła `platform` znalazła ekran zapisujący sam do `localStorage` (0.4.5).
2. **Funkcje platformy sprawdzamy na docelowym urządzeniu; „po cichu nic nie robi” to błąd.** `navigator.vibrate` na iOS nie istnieje, Web Audio wycisza tryb cichy (0.4.0); zainstalowana PWA nie przeładowuje się sama (0.4.2).
3. **Każda wartość, tekst i zdarzenie ma jedno miejsce; dokumenty wskazują stałą, nie kopiują wartości.** Domyślny cel w 7 plikach, cel dzienny świętowany na 3 sposoby, animacje w 8 komponentach (0.4.4), 29 promieni wpisanych w komponentach (0.4.5); plan wdrożenia z kopiami tabel rozjechał się z aplikacją (0.2.0, 0.4.1).
4. **Po każdej zmianie w komponentach: build i ekran w przeglądarce, 0 ostrzeżeń; przy przebudowie stylów porównujemy style obliczone przed i po, nie zrzuty na oko.** Testy jednostkowe nie kompilują komponentów: kolizja nazw importu (0.4.3), komentarz w środku wywołania (0.4.4), ostrzeżenia Svelte (0.1.0).
5. **Po naprawie szukamy wszystkich miejsc z tą samą logiką.** Podział `er` na `e r` naprawiony w polu, ale został w podglądzie przycisku (0.2.0).

## Telefon, wdrożenie, dotyk
6. **Nie budujemy UI na pomiarze klawiatury systemowej iOS.** Pewne są tylko: własna klawiatura albo układ odporny na jej wysokość i przewinięcie o minimalną różnicę z `visualViewport`. Podpowiedzi pod klawiaturą (0.4.0), pytanie wypchnięte poza ekran (0.4.3).
7. **Pliki builda wgrywamy „gdy nowsze”, nigdy „gdy inny rozmiar”; pliki bez hasha w nazwie zawsze.** `index.html` i `sw.js` miały ten sam rozmiar i nie zostały podmienione (0.4.2).
8. **Aplikacja sama mówi, że jest nowa wersja, i pokazuje swój numer.** Bez tego nie wiadomo, co działa na telefonie (0.4.2).
9. **Nakładki i gesty nad przyciskami testujemy na przewijanej liście i w formularzu; gest przytrzymania anuluje ruch palca i połyka kliknięcie po sobie.** Przełącznik haptyczny otwierał lekcje przy przewijaniu i blokował wysyłkę formularza (0.4.3).
10. **Testujemy na ekranie 375×812 oraz na najmniejszym (320×640) i największym (430×932), z najdłuższą treścią (wiele słów, długie znaczenia), sprawdzając skryptem, czy nic nie wystaje; elementy przyklejone do ekranu kompensujemy w kontenerze przewijania.** Panel wyniku poza ekranem (0.1.0), dwa boksy spychające przyciski (0.3.0), klawiatura zasłaniająca Hint (0.4.0); kafelek „Wood ×3” z listą słów poszerzał kolumnę siatki (`1fr` → `minmax(0, 1fr)`), wachlarz kart wystawał na 320 px (0.5.9).

## Nauka i odpowiedzi
11. **Interfejs nie korzysta z wiedzy o poprawnej odpowiedzi.** Pole dzieliło `er` według liczby sylab odpowiedzi; testy muszą obejmować niedokończone wpisy (0.2.0).
12. **Stan widoczny dla użytkownika ma jedno źródło, a każdy stan inną postać.** Tony w osobnej tablicy rozjechały się z tekstem pola (0.2.0); ton neutralny wyglądał jak „bez tonu” (0.3.0).
13. **Tempo nauki ustala użytkownik.** Automatyczne przejście po poprawnej odpowiedzi nie dawało się przyjrzeć (0.4.3).
14. **Projektujemy pod najszybszą realną ścieżkę i testujemy ją wprost.** Wpisanie całego `mifan` i samych tonów wymagało klikania sylaba po sylabie (0.3.0).
15. **Akcja powtarzalna (odtwarzanie) nigdy nie jest jednorazowa.** Hint z dźwiękiem działał tylko raz (0.3.0).
16. **Teksty i tytuły zależne od wyniku testujemy na krańcach: 0% i 100%.** „Almost flawless” przy 15/15 (0.4.3), „Well done” przy 0/5 (0.1.0), kwadrat tygodnia holo dopiero przy 2× celu (0.5.5).
17. **Dystraktor musi być wiarygodny i dobrany do celu ćwiczenia; deduplikujemy po tym, co widzi użytkownik.** „used in 上声” jako znaczenie (0.3.0), homofony w Fill the gap (0.4.0), dwie identyczne opcje (0.1.0).
18. **Reguły kolejności i czasu testujemy na konkretnych danych i kalendarzu.** To samo słowo dwa razy z rzędu (0.1.0), seria przerywana przy dwóch dniach bez celu (0.4.0).
19. **Liczby „za okres” zapisujemy od początku w dziennych podsumowaniach; funkcja liczona z historii od razu ją odzwierciedla.** Brak celności tygodnia (0.4.1), pieczęcie za dawny postęp (0.4.0).
20. **Forma pytania jest zamrożona na czas kroku.** Zmieniała się po odpowiedzi (0.1.0).
21. **Jedna reguła nagrody w każdym miejscu, które ją przyznaje — i po każdej akcji widać, co dała i dlaczego nie więcej.** Trener kresek liczył kropkę 土 raz dziennie i tylko dla słów jednoznakowych, sesje raz na sesję; kropka „nie wpadała” bez słowa wyjaśnienia (0.5.5).

## Dane
22. **Po każdej transformacji danych porównujemy liczby przed i po, na prawdziwych rekordach; najpierw normalizacja, potem klasyfikacja.** +220 „słów” z nazwisk, zepsute 和 (0.3.0).
23. **Pokrycie zasobów mierzymy skryptem, zanim uznamy dane za kompletne.** 35% słów bez nagrania (0.3.0).
24. **Tekst z zewnętrznych plików normalizujemy (NFKC) przed porównaniem ze słownikiem — i sprawdzamy, co NFKC zmienia.** PDF zapisał 子 jako ⼦ (0.4.0); NFKC zamienia „…” na „...”, przez co 和…比 rozpadło się na dwa słowa; pinyin w PDF używa liter ɡ i ɑ (0.5.2).
25. **Remisy w sortowaniu rozstrzygamy jawnie; nie porównujemy liczb z różnych źródeł bez wspólnej skali.** 会 kuài zamiast huì, „only son” zamiast „list” (0.4.0).
26. **Wynik OCR to podpowiedź: zawsze ekran przeglądu, jakość mierzona na prawdziwym materiale (także celowo pogorszonym), z pełnym słownikiem — a silnik wybieramy pomiarem.** Mylone znaki na zrzutach z pinyinem (0.4.0); Tesseract 17/26 słów, etykiety „n.” czytane jako 队 (0.5.0); PaddleOCR 71/71 wierszy na 4 stronach, po zmniejszeniu zdjęcia do 50% zgubił 下 — stąd powiększanie małych zdjęć (0.5.2).
27. **Dane wybrane automatem oglądamy na kilku słowach przed wdrożeniem.** „Najkrótsze” zdania przykładowe były bezwartościowe (0.4.0).
28. **Stałe treści nagrywamy raz przy budowaniu, zamiast syntezować na urządzeniu.** Robotyczny głos w READ (0.2.0).
29. **Po dodaniu biblioteki sprawdzamy, co trafia do pamięci offline i skąd pobiera pliki (zakładka Network).** pdf.js (1,7 MB) w precache (0.4.0); biblioteka OCR domyślnie ściągała runtime z jsDelivr, a import `onnxruntime-web` wciągał wersję WebGPU (30 MB zamiast 15 MB) (0.5.2).
30. **Przed pobraniem dużych zasobów sprawdzamy miejsce na dysku i rozmiar.** Pełny clone audio-cmn zapełnił dysk (0.1.0).

## Wygląd
31. **Każdą nową zmienną i efekt sprawdzamy w obu motywach.** Brak `--earth-c` w ciemnym (0.4.0), biały tekst toastu na holo (0.4.1), za jasna ramka rdzy (0.2.0).
32. **Małe elementy potrzebują większego nasycenia; nagrody i ikony oceniamy w docelowym rozmiarze i na prawdziwym tle.** Blade kropki żywiołów, niewidoczne diamenty, nieczytelny żółw (0.2.0).
33. **Wskaźnik bez etykiety nie istnieje; ekran oceniamy w stanie nowego użytkownika i zawsze mówi „co dalej”.** Kropki 7 dni, samo „22 new” (0.3.1), brak informacji po lekcji (0.3.0), monotonna pierwsza sesja (0.1.0).
34. **Warstwa holo wygrywa ze stylami komponentów; element, który może być holo, nie ustawia własnego koloru tekstu.** Holo niewidoczne na odznakach (0.1.0), biały tekst toastu (0.4.1). Każdy kolor pochodny (odcień, gradient) liczymy z jednej bazy — dwie palety tego samego żywiołu rozjechały się w odcieniach (0.5.7). Znak 木 na odznace karty słowa pod nakładką holo (0.5.3).
35. **Gradienty odznak nie służą do wypełnień o zmiennej długości; wypełnienia sprawdzamy przy 10, 50 i 90%.** Pasek Pinyin „niedokończony” (0.4.1).
36. **CSS: lokalne klasy nie powtarzają nazw globalnych, elementy wystające poza kartę nie są jej dziećmi, przyciski z ikoną centrujemy siatką.** Ogromne „Got it” (0.1.0), ucięta pieczęć 精 (0.1.0), niewyśrodkowane ikony (0.4.1).
37. **Animacje bez końca tylko na `transform` i `opacity`; w przewijanych rzędach żadnych animowanych gradientów (`@property`) ani filtrów.** Ramka słowa z maestrią i błysk diamentów przerysowywały się co klatkę — górna lekcja przewijała się na iPhonie z zacięciami (0.5.3).

## Svelte 5
38. **Obiekty ze stanu porównujemy po id, nie przez `===` ani `includes`.** Kafelki w „Build the sentence”, podgląd opcji (0.4.0, 0.4.3).
39. **Obiekty zewnętrzne (Hanzi Writer, wykresy) tworzymy raz poza śledzeniem zależności; komponent z takim obiektem owijamy w `{#key}`.** Kasowany rysunek (0.4.0), „Next character” bez zmiany (0.4.3).
40. **Skrót klawiszowy w komponencie, który pojawia się po naciśnięciu klawisza, odrzuca to samo naciśnięcie.** Enter od razu zamykał panel wyniku (0.4.0).
41. **Dane arkusza nie znikają przed końcem animacji zamknięcia; leniwy cache nie zależy od kolejności renderowania.** Awaria „New lesson” (0.1.0), puste opisy znaków (0.4.0).
42. **`{@const}` stoi zaraz po otwarciu bloku, snippety na najwyższym poziomie komponentu.** Błędy kompilacji (0.1.0, 0.2.0).
