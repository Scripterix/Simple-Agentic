# SimpleAgentic — kierowcy

Prosta strona w HTML, CSS i JavaScript, wyświetlająca dane z `kierowcy.json`.

## Uruchomienie

W terminalu w folderze projektu uruchom:

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

Otwórz **http://localhost:8000**. Serwer zatrzymasz skrótem **Ctrl+C**.
Strona wymaga lokalnego serwera, ponieważ JavaScript pobiera plik JSON przez `fetch`.

## Pliki i przepływ danych

- `kierowcy.json` — dane kierowców, podsumowania i wyniki dzienne; zarobki są w PLN.
- `index.html` — struktura strony i szablon karty kierowcy.
- `style.css` — wygląd oraz układ na komputerze i telefonie.
- `app.js` — wczytanie JSON, podsumowanie floty oraz wyświetlenie kart i tabel dziennych.

Po zmianie JSON kliknij **Odśwież dane**. Podsumowania zarobków i przejazdów
pochodzą z pól kierowcy, a łączny czas pracy z sumy godzin dziennych.
Przy edycji danych zachowaj zgodność podsumowań kierowcy z jego dniami.
Godziny tygodniowe w przykładzie obejmują trzy zapisane dni.

## Zespół agentów i nauka na błędzie

Role i sposób delegowania opisuje [AGENTS.md](AGENTS.md): Dyrygent,
Analityk, Agent od Danych oraz niezależny Evaluator.

Zespół wykonuje zadania w sesji asystenta z dostępną delegacją.
Strona HTML wyświetla dane kierowców; nie uruchamia agentów ani API.

Mały eksperyment znajduje się w `agentic/`:

- [Przebieg](agentic/przebieg.md) — zadanie, kontrolowany błąd, oceny i poprawka.
- [Lekcje](agentic/lekcje.md) — reguła wyprowadzona z informacji zwrotnej.
- `proba-1.json`, `proba-2.json` — jawnie przygotowane kopie treningowe.
- `wynik-1.json`, `wynik-2.json` — raporty Agenta od Danych.
- [Przegląd dla Dota](agentic/dot-review.md) — instrukcja niezależnej oceny.

Przykładowe polecenie do kolejnej sesji:

> Przeczytaj AGENTS.md i agentic/lekcje.md. Jako Dyrygent uruchom Analityka,
> Agenta od Danych i Evaluatora. Podsumuj wskazany plik, sprawdź wynik
> niezależnie i pokaż, które wcześniejsze lekcje zostały zastosowane.

Samodoskonalenie oznacza tu poprawę procedury i zapis reguły stosowanej
w następnym zadaniu. Nie zmieniamy wag modelu. Pliki z rolami i lekcjami
same nie tworzą działającego zespołu — wykonanie wymaga asystenta
z narzędziem delegowania.
