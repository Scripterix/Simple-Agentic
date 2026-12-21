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

- `kierowcy.json` — dane kierowców, podsumowania i wyniki dzienne; pole `zarobki` oznacza w tym przykładzie obrót w PLN przed odliczeniem kosztów.
- `index.html` — struktura strony i szablon karty kierowcy.
- `style.css` — wygląd oraz układ na komputerze i telefonie.
- `app.js` — wczytanie JSON, podsumowanie floty oraz wyświetlenie kart i tabel dziennych.
- `calculations.mjs` — sumowanie dni, tydzień prognozy i czas potrzebny do realizacji celów.

Po zmianie JSON kliknij **Odśwież dane**. Zgodnie z L001 wszystkie podsumowania
liczymy z kompletnych dni. Strona zgłasza rozbieżność z polami zbiorczymi kierowcy.

## Obrót na godzinę i plan tygodnia

Każdy kierowca ma osobne cele **2500 i 3000 zł obrotu** oraz pole
**Ile dni jeszcze jeżdżę?**. Zmiana liczby dni od razu przelicza prognozę.

- Obrót/h = suma obrotu z dni / suma godzin; stawkę zaokrąglamy tylko do wyświetlenia.
- Minuty dziennie = brakujący obrót × dotychczasowe godziny × 60 / (dotychczasowy obrót × wybrane dni), zaokrąglone w górę.
- Prognoza bierze dni z ostatniego zapisanego tygodnia danego kierowcy, od poniedziałku do niedzieli.
- Dostępne dni liczymy po ostatnim wpisie do niedzieli tego tygodnia, bez używania daty dzisiejszej. Dla zapisu z 23.12.2026 to **24–27.12, czyli 4 dni**.
- Osiągnięty cel, brak dni i brak dodatniej stawki mają osobne komunikaty. Wynik ponad 24 h dziennie jest oznaczony jako niewykonalny przy przyjętym tempie.

Przykład: Jan ma 50 zł/h. Przy 4 dniach potrzebuje **6 h 30 min/dzień** do
2500 zł i **9 h/dzień** do 3000 zł; przy 3 dniach odpowiednio **8 h 40 min**
i **12 h**. Wybór dni jest zachowany podczas odświeżania danych w otwartej
stronie, do czasu jej przeładowania. Plik źródłowy pozostaje bez zmian.

Testy obliczeń, bez instalowania zależności:

```powershell
node --test tests/calculations.test.mjs
```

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
