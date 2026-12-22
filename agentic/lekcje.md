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

## L002 — zaokrąglaj dopiero wynik zmiany stawki

Status: **sprawdzona na dwóch przypadkach tego samego zbioru — 2026-12-22**.

- Błąd: w kontrolowanej demonstracji Agent od Danych odjął etykiety Anny:
  51,79 − 50,95 = +0,84 zł/h. Evaluator zwrócił **FAIL**; zmiana
  dokładnych stawek wynosi 5/6 zł/h, czyli po zaokrągleniu +0,83 zł/h.
- Przyczyna: wcześniejsze zaokrąglenie dwóch wartości pośrednich.
- Nowa reguła: po zastosowaniu L001 licz stawkę jako sumę obrotu z dni
  podzieloną przez sumę godzin. Odejmuj dokładne stawki i dopiero zmianę
  zaokrąglaj do 0,01 zł/h (HALF_UP). Etykiety służą do wyświetlania.
- Zakres: porównywanie stawek przy dostępnych dokładnych kwotach i dodatnich
  godzinach. Pieniądze sumuj w groszach; nie odtwarzaj dokładnych wartości
  z samych etykiet. Inne rodzaje wyników mogą wymagać innego zaokrąglenia,
  np. planowane minuty jazdy zaokrąglamy w górę.
- Test i warunek sprawdzenia: niezależny Evaluator akceptuje poprawkę Anny
  (107000 gr / 21 h → 145000 gr / 28 h: +0,83 zł/h) oraz pierwszy wynik
  dla floty (341000 gr / 67 h → 470000 gr / 90,5 h: +1,04 zł/h).
- Dowód: po przekazaniu FAIL Agent od Danych przeczytał kandydaturę L002,
  poprawił Annę i zastosował regułę do floty. Evaluator niezależnie przeliczył
  dni (`Fraction`, HALF_UP arytmetyką całkowitą): **PASS poprawki Anny**
  i **PASS pierwszego wyniku floty**. Wystarczyła jedna runda poprawki.
- Źródło obserwacji: `raport-dzien-4.json` już zawiera poprawne zmiany
  i ostrzeżenie o zaokrągleniach. Lekcja utrwala tę obserwację;
  nie jest naprawą błędu tego raportu.
- Granica wniosku: Anna i flota to dwa przypadki tego samego zbioru danych,
  nie niezależne zbiory ani dowód ogólnej poprawy modelu.
- Przebieg i wyniki sesji: `../Session_Raport.md`.

To zapis instrukcji do kolejnych zadań, bez zmiany wag modelu.
