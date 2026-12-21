# Lekcje zespołu

## L001 — porównaj podsumowanie ze szczegółami

Status: **sprawdzona na dwóch przykładach — 2026-12-21**.

- Błąd: w kontrolowanej kopii `proba-1.json` Jan ma `zarobki: 1300`,
  chociaż jego dni dają 1200 zł. Suma pól zbiorczych floty wynosi wtedy
  3510 zł zamiast 3410 zł. Evaluator odrzucił wejściową wersję 0.
- Przyczyna: przyjęcie pola zbiorczego bez porównania z rekordami dziennymi.
- Nowa reguła: przed przyjęciem podsumowania porównaj zarobki, przejazdy
  i godziny każdego kierowcy z sumą jego dni. Zgłoś rozbieżność i stosuj
  źródło uzgodnione dla konkretnego zadania. Pieniądze licz w groszach.
- Zakres: dane kierowców z kompletnymi rekordami dziennymi. W tym demo
  dni są uzgodnionym źródłem sum. Przy niekompletnych lub sprzecznych
  źródłach nie zgaduj, które dane są poprawne.
- Warunek sprawdzenia lekcji: Evaluator akceptuje poprawkę pierwszej próby
  i pierwszy wynik drugiej próby z innym kierowcą oraz inną rozbieżnością.
- Dowód dotychczasowy: niezależny Evaluator zaakceptował `wynik-1.json`:
  341000 gr, 172 przejazdy, 67 h; pełna lista jednej rozbieżności Jana.
- Dowód drugiej próby: pierwszy raport `wynik-2.json` dostał PASS:
  343500 gr, 172 przejazdy, 67,5 h. Agent sam zgłosił inne pole u innego
  kierowcy: Piotr, przejazdy 61 w podsumowaniu, 58 w dniach.
- Zastosowanie w stronie (2026-12-21): `calculations.mjs` sumuje dni dla
  podsumowań i prognozy obrotu/h. Interfejs zgłasza rozbieżności zamiast
  korzystać z błędnych pól zbiorczych. Evaluator zaakceptował obliczenia;
  test przeglądarkowy z błędnymi agregatami zachował poprawne sumy i cele.
- Granica wniosku: dwa przykłady potwierdzają zastosowanie reguły w tych
  przypadkach. Nie wykonano porównania z zespołem bez lekcji, więc nie
  wykazano jej przyczynowego wpływu ani ogólnej poprawy modelu.

To zapis instrukcji do kolejnych zadań, bez zmiany wag modelu.
