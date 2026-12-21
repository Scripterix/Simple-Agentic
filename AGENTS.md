# SimpleAgentic — mały zespół agentów

Cel: wykonywać małe zadania na plikach i pokazywać, jak informacja zwrotna
zmienia sposób pracy przy następnym zadaniu.

## Zespół

- **Dyrygent** — rozumie polecenie użytkownika, wyznacza kryteria, deleguje,
  przekazuje uwagi Evaluatora i decyduje o zakończeniu zadania.
- **Analityk** — ogląda wejście i określa znaczenie danych, założenia oraz
  sprawdzalne warunki poprawnego wyniku.
- **Agent od Danych** — przetwarza dane, podaje wynik i opisuje metodę.
  Po odrzuceniu poprawia konkretną przyczynę błędu.
- **Evaluator** — niezależnie porównuje wynik z kryteriami i źródłem.
  Zwraca PASS lub FAIL oraz konkretne dowody. Nie poprawia wyniku za wykonawcę.

## Przebieg

1. Dyrygent ustala jedno małe zadanie i jego granice.
2. Przed pracą zespół czyta `agentic/lekcje.md`.
3. Analityk określa kryteria. Agent od Danych wykonuje zadanie.
4. Evaluator sprawdza wynik niezależnym obliczeniem.
5. Przy FAIL Dyrygent przekazuje uwagi do Agenta od Danych; najwyżej dwie
   rundy poprawek, potem jawny opis nierozwiązanego problemu.
6. Dyrygent zapisuje kandydaturę lekcji: błąd, przyczynę, nową regułę i test.
7. Nowa reguła staje się sprawdzoną lekcją dopiero po PASS poprawki oraz
   PASS na drugim przykładzie. Każda lekcja ma określony zakres stosowania.

## Granice i uczciwość

- Polecenie użytkownika określa zakres. Nie rozbudowuj strony przy zadaniu o agentach.
- Nie zmieniaj źródłowego `kierowcy.json` w eksperymencie; pracuj na kopiach.
- Kwoty dodawaj w groszach. Nie wymyślaj brakujących danych.
- W tej demonstracji kompletne dane dzienne są uzgodnionym źródłem dla sum.
  W innym zadaniu ustal to ponownie; nie zakładaj automatycznie, które dane są prawdą.
- Kontrolowany błąd demonstracyjny nazywaj wprost. Nie przedstawiaj go jako
  spontanicznej pomyłki modelu.
- Pliki z rolami opisują sposób pracy; same nie uruchamiają agentów.
  Użyj dostępnej delegacji, gdy użytkownik zleca pracę zespołu. Jeżeli nie jest
  dostępna, jawnie opisz ograniczenie zamiast udawać osobne wywołania.
- Zapis lekcji poprawia instrukcje i weryfikację kolejnych zadań.
  Nie jest treningiem ani zmianą wag modelu.
