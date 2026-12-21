# Mały eksperyment zespołu — 2026-12-21

Cel użytkownika: zobaczyć Dyrygenta, Analityka, Agenta od Danych
i Evaluatora oraz dotknąć samodoskonalenia i nauki na błędzie.

Dyrygentem był główny asystent Codex. Osobne wywołania delegowanych
agentów miały nazwy `analityk`, `od_danych` i `evaluator`. Ten dokument
jest streszczeniem Dyrygenta; nie jest surowym logiem sesji.

## Kontrakt Analityka

Podsumować zarobki, przejazdy i godziny całej floty. W tym eksperymencie
kompletne dni są uzgodnionym źródłem sum. Kwoty liczymy w groszach.
Sprawdzamy każdy wynik kierowcy, sumy floty i pełną listę rozbieżności
między polami zbiorczymi a dniami. Każda próba ma 3 kierowców i 9 dni.

## Próba pierwsza — feedback i poprawka

Dyrygent utworzył `proba-1.json` z oryginalnego `kierowcy.json` i celowo
zmienił zarobki Jana z 1200 na 1300 zł. Jego dni pozostały bez zmian.
To jawny błąd demonstracyjny w danych, nie spontaniczna pomyłka modelu.

| Etap | Wykonawca | Dowód i wynik |
| --- | --- | --- |
| Kryteria | Analityk | Z dni: 341000 gr, 172 przejazdy, 67 h. |
| Ocena wejściowej wersji 0 | Evaluator | **FAIL**: pola zbiorcze dają 351000 gr. Jan: 130000 gr zamiast 120000 gr. |
| Kandydatura lekcji | Dyrygent | Zapis L001: przed przyjęciem sum porównaj je ze szczegółami. |
| Poprawka raportu | Agent od Danych | `wynik-1.json`: sumy z dni oraz jawny wpis o rozbieżności Jana. |
| Niezależna ponowna ocena | Evaluator | **PASS**: 341000 gr, 172 przejazdy, 67 h; lista rozbieżności kompletna. |

Nie było odrzuconego raportu wykonanego przez Agenta od Danych w próbie 1:
FAIL dotyczył zastanego, kontrolowanie błędnego podsumowania wejściowego.

## Próba druga — zastosowanie reguły w nowym zadaniu

Dyrygent przygotował `proba-2.json` od nowa. Dzienny zarobek Anny z 21.12
wzrósł z 300 do 325 zł, a godziny z 6 do 6,5; jej pola zbiorcze dostosowano.
Inny kontrolowany błąd dotyczył Piotra: 61 przejazdów w podsumowaniu
przy 58 przejazdach wynikających z dni.

Agent od Danych dostał nowy plik, ten sam kontrakt i polecenie przeczytania
lekcji. Nie wskazano mu błędnego kierowcy ani pola. Przy pierwszym oddaniu
zapisał `wynik-2.json`, sam zgłaszając rozbieżność Piotra.

Evaluator ponownie policzył źródło niezależnie: **PASS** przy pierwszej
ocenie raportu — **343500 gr, 172 przejazdy, 67,5 h**. Zmiany Anny zostały
uwzględnione. L001 otrzymała status sprawdzonej na dwóch przykładach.

## Co pokazaliśmy

Delegowanie → sprawdzalne kryteria → niezależny FAIL → poprawka → PASS
→ reguła w pliku → jej zastosowanie w nowym zadaniu → kolejny PASS.

Zespół wykonał zadania w sesji asystenta. Repozytorium przechowuje role,
wejścia, wyniki i lekcję; nie zawiera samodzielnego silnika uruchamiającego
modele. Nie zmieniano wag modelu. Nie badano wpływu lekcji względem próby
bez niej, więc to demonstracja procedury, nie dowód ogólnej poprawy modelu.

Źródłowy `kierowcy.json` pozostał bez zmian. SHA-256 przed i po eksperymencie:
`A1AFDAE7769E2786FFCD472DE11E239E48AFD438FDA93E2616A0A733557C0A21`.
Kopie i raporty z `agentic/` nie są podłączone do strony HTML.

## Kolejne zadanie — obrót/h i plan tygodnia

Użytkownik zlecił dodanie do strony celów 2500/3000 zł i wyboru liczby dni.
Analityk niezależnie obliczył wzorzec z dni w Pythonie, Agent od Danych
napisał `calculations.mjs` i testy, Dyrygent połączył moduł z HTML/CSS/JS,
a Evaluator wykonał niezależne obliczenia i audyt kodu: **PASS, 10/10 testów**.

Prognoza dla 4 dni: Jan 6 h 30 min / 9 h, Anna 7 h 01 min / 9 h 29 min,
Piotr 6 h 34 min / 8 h 59 min dziennie. Jan przy 3 dniach: 8 h 40 min / 12 h.
Tydzień liczymy osobno od ostatniego zapisu kierowcy; obecnie pozostają
24–27.12.2026. Prognoza uwzględnia wyłącznie rekordy ostatniego tygodnia.

Dyrygent sprawdził w przeglądarce zgodność z wzorcem, niezależne pola dni,
walidację i odświeżanie, stany bez dni/stawki, osiągnięte i niewykonalne cele,
zastosowanie L001 przy błędnych agregatach oraz układ 320–1440 px i tekst 200%.
Warianty wejścia podmieniano wyłącznie w przeglądarce. Źródłowy JSON
pozostał bez zmian. Ten etap wykorzystuje L001; nie dodawano nowej lekcji
ani nie wprowadzano celowo błędu do implementacji.
