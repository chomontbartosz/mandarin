# Rejestr decyzji

Ustalenia, które obowiązują, z datą i powodem. Nowa decyzja = nowy wiersz **na górze tabeli** (najnowsze pierwsze). Decyzja zmieniona → stary wiersz poprawiamy i dopisujemy datę zmiany. Szczegóły działania: [koncepcja-projektu.md](koncepcja-projektu.md).

| Data | Obszar | Decyzja | Dlaczego |
|---|---|---|---|
| 2026-12-13 | Struktura | Każda rzecz ma jedno źródło także w kodzie: ustawienia (`OPTIONS`), tryby (`MODES`), nagrody (`rewards.js`), ruch (`motion.js` + `motion.css`); widoki nie liczą postępu. Koncepcja nie powtarza liczb ani tekstów z kodu. Audyt zgodności (`AUDYT.md`) przed każdym kamieniem milowym; Roadmap w README, szczegóły w pomysłach. | Wnioski z audytu 1 (`AUDYT.md`). |
| 2026-12-12 | Nauka | Po poprawnej odpowiedzi przycisk Next zamiast automatycznego przejścia; Smart Mix z wybieranymi rodzajami pytań (Custom session); pisanie zaliczane przy pomyłkach na ≤ połowie kresek; seria bez mrożenia. | Uwagi z testów na iPhonie: za szybkie przechodzenie, za surowe pisanie, mrożenie niepotrzebne. |
| 2026-12-12 | Aktualizacje | Nowa wersja czeka na „Update now” w Settings (czerwona kropka), sprawdzana przy każdym powrocie do aplikacji. | Zainstalowana PWA na iOS nie przeładowuje się sama; automatyczne przeładowanie przerwałoby sesję. |
| 2026-12-11 | Gamifikacja | **Progress pokazuje bieżący tydzień** (pon–niedz, od poniedziałku od zera) + sumy „od początku”; cel dzienny w nagłówku jako odznaka-klejnot, bez licznika serii. | Co tydzień nowy start motywuje bardziej niż 12-tygodniowa mapa; nagłówek ma być spokojny. |
| 2026-12-11 | Dokumentacja | Koncepcja (`koncepcja-projektu.md`) opisuje tylko stan obowiązujący; decyzje tutaj, mapa plików w `STRUKTURA.md`, komendy w `KOMENDY.md`, README = spis treści + SoT. | Krótsze dokumenty, jedno miejsce na każdą informację. |
| 2026-12-11 | Klawiatura | Własna klawiatura pinyin w zainstalowanej aplikacji, systemowa w przeglądarce (Settings → Keyboard). | iOS nie pozwala niezawodnie trzymać podpowiedzi nad klawiaturą systemową. |
| 2026-12-11 | Import | Import lekcji ze zdjęcia/PDF bez płatnego AI: OCR w przeglądarce + pdf.js + dopasowanie do słownika, w jednym pliku. | Darmowo, offline-friendly, łatwe do podmiany. |
| 2026-12-11 | Słownik | **HSK + CC-CEDICT** (ok. 117 tys. słów); HSK zostaje źródłem poziomów i częstości. Wszystkie nagrania słów w repozytorium. | Lekcje z lektorką zawierają słowa spoza HSK; budżet na dane do 300–400 MB. |
| 2026-12-11 | Żywioły | 5 żywiołów, **maestria = 5/5** dla wszystkich słów (słowa 4/4 tracą holo do zdobycia Earth). | Pisanie jest pełnoprawną umiejętnością. |
| 2026-12-11 | Ćwiczenia | Drills dają XP, nie zmieniają żywiołów. | Algorytm maestrii zostaje czysty, ćwiczenia są zabawą i powtórką. |
| 2026-12-11 (zm. 2026-12-12) | Gamifikacja | XP, cel dzienny, seria (bez mrożenia — usunięte 2026-12-12), 12 pieczęci, liczone wstecz z `days`. Bez rankingów. | Regularność bez presji rywalizacji. |
| 2026-12-11 | Definicje | Bez notek o wymowie regionalnej i znaczeń spoza Chin kontynentalnych — czyszczone automatycznie. | Bez ręcznej edycji tysięcy haseł. |
| 2026-12-11 | Ekran główny | Prowadzi do następnego kroku: powitanie z zaproszeniem, wynik ostatniej sesji z rekomendacją, procent przy lekcji. | Po pierwszej lekcji użytkownik nie widział celu ani postępu. |
| 2026-12-11 | Audio | audio-cmn (prawdziwy głos) + własne nagrania neuronowe (edge-tts); głos systemu tylko awaryjnie; bez sklejania sylab. | Najlepsze darmowe połączenie; Tone Perfect ma licencję NC-ND i tylko sylaby. |
| 2026-12-11 | Wygląd | Stonowane Pearl / Obsidian, osiągnięcia w stylu holo; `--brand` mandarynka zarezerwowany. Własna biblioteka ikon, bez emoji. | Spokojne tło, żeby osiągnięcia błyszczały. |
| 2026-12-11 | Nauka | Odblokowanie = 3 poprawne z rzędu, maks. 1 punkt na sesję, trzeci w pełnej formie; błąd zeruje serię; odblokowania nie tracimy (rdza + Leitner). Sesja o stałej długości. | Pamięć długotrwała zamiast krótkotrwałej; jasny cel sesji. |
| 2026-12-11 | Wpisywanie | `hao` → rząd tonów (brak = neutralny) → hanzi zawężone do pinyinu; w pytaniu o pinyin zawsze 5 tonów. | Szybkie wpisywanie bez zdradzania odpowiedzi. |
| 2026-12-11 | READ | Pinyin przez natywny `<ruby>`; dymek tylko z pinyinem i znaczeniem; tekst odblokowany po komplecie poprawnych odpowiedzi (懂). | Nacisk na czytanie; zero bibliotek. |
| 2026-12-11 | Dane | ID słowa = `hanzi|pinyin`; tylko znaki uproszczone; w UI HSK 2.0, HSK 3.0 przechowywane. | Rozróżnia wymowy jednego znaku; zgodność z HSK Standard Course. |
| 2026-12-11 | Architektura | Svelte 5 + Vite + JS, PWA, local-first; własny serwer (FTP) + MySQL przez jeden `api.php`; konto opcjonalne. | Najmniej kodu, wszystko w jednym miejscu, działa offline. |
