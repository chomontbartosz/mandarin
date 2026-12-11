# Komendy

Uruchamiasz w folderze projektu. Wdrożenie na serwer: `docs/DEPLOY.local.md` (tylko lokalnie).

## Na co dzień

| Komenda | Co robi |
|---|---|
| `npm install` | instaluje zależności i włącza hook pre-commit |
| `npm run dev` | aplikacja lokalnie: http://localhost:5173 |
| `npm test` | testy logiki (Vitest) |
| `npm run check` | strażnik reguł z README → „Jak pilnujemy 100% zgodności” |
| `npm run build` | wersja produkcyjna do `dist/` (to wgrywasz na serwer) |
| `npm run preview` | podgląd zbudowanej wersji |
| `npm run api` | lokalny serwer PHP dla API (wymaga MySQL) |

## Dane i nagrania (rzadko, przy nowym wydaniu)

| Komenda | Co robi |
|---|---|
| `npm run data` | buduje słownik (HSK + CC-CEDICT) → `public/data/dict.json`, `dict-more.json` |
| `npm run extras` | zdania przykładowe i budowa znaków → `public/data/extras.json` |
| `npm run word-audio` | dogrywa brakujące nagrania słów (po `npm run data`; wznawia się; pierwszy raz ok. 25 min) |
| `npm run tts` | dogrywa brakujące nagrania zdań READ (`-- --force` = wszystkie od nowa) |

Nagrania wymagają `pip3 install edge-tts`. Dodatkowe słowa do nagrania (np. ze zgłoszeń „No audio”) dopisujesz do `scripts/audio-extra.txt`.
