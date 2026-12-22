# Raport sesji — 2026-12-22

## Jedna rzecz, której może nauczyć się Agent od Danych

**L002: zaokrąglaj dopiero wynik obliczenia. Nie odejmuj zaokrąglonych
etykiet, gdy masz dostęp do dokładnych danych.**

Poprzednie iteracje utrwaliły L001: najpierw porównaj podsumowania
z kompletnymi rekordami dziennymi. L002 dodaje kolejny krok: nawet
poprawne sumy mogą dać błędną zmianę stawki, jeżeli zaokrąglisz za wcześnie.

## Podstawa w poprzednich iteracjach

- Próba 1: kontrolowany błąd w podsumowaniu Jana; poprawiony raport podał
  341000 gr, 172 przejazdy i 67 h. Zapis poprzedniej sesji dokumentuje PASS.
- Próba 2: inna rozbieżność, w przejazdach Piotra; pierwszy raport podał
  343500 gr, 172 przejazdy i 67,5 h. Zapis poprzedniej sesji dokumentuje PASS.
- W tej sesji Dyrygent ponownie przeliczył sumy floty obu prób z ich dni
  i potwierdził zgodność z `wynik-1.json` oraz `wynik-2.json`.
- [Raport dnia 4](agentic/raport-dzien-4.json) zawiera już poprawną metodę
  liczenia zmian oraz ostrzeżenie o zaokrągleniach. Nowa lekcja utrwala
  tę obserwację; nie naprawiamy tego raportu.

Źródła poprzednich prób: [przebieg](agentic/przebieg.md),
[lekcje](agentic/lekcje.md), `agentic/proba-1.json`, `agentic/proba-2.json`
oraz odpowiadające im pliki `wynik-*.json`.

## Mały eksperyment: Anna, następnie flota

Porównujemy przykładowe dane z okresów 21–23.12 i 21–24.12.2026.
W tym zadaniu kompletne dni w `kierowcy.json` są uzgodnionym źródłem sum.
Kwoty sumujemy w groszach. Stawka to suma obrotu / suma godzin;
zmianę dokładnych stawek zaokrąglamy na końcu do 0,01 zł/h (HALF_UP).

| Przypadek | Sumy przed → po | Odejmowanie zaokrąglonych etykiet | Zmiana z dokładnych stawek |
| --- | --- | --- | --- |
| Anna | 107000 gr / 21 h → 145000 gr / 28 h | 51,79 − 50,95 = **+0,84 zł/h** | 1450/28 − 1070/21 = 5/6 → **+0,83 zł/h** |
| Flota | 341000 gr / 67 h → 470000 gr / 90,5 h | 51,93 − 50,90 = **+1,03 zł/h** | 4700/90,5 − 3410/67 = 12590/12127 → **+1,04 zł/h** |

Błędna metoda jest pokazana celowo. Nie była spontaniczną pomyłką modelu.
Wersja 0 Agenta od Danych obejmowała wyłącznie Annę; błędne odejmowanie
etykiet floty w tabeli służy porównaniu metod, nie było jego oddanym wynikiem.

## Faktyczny przebieg delegacji w tej sesji

Dyrygent uruchomił osobno Analityka, Agenta od Danych i Evaluatora.
Każdy przeczytał `agentic/lekcje.md` przed pracą.

1. Analityk określił kryteria, okresy, metodę i wzorce obu przypadków.
2. Agent od Danych na jawne polecenie Dyrygenta zastosował błędną metodę
   dla Anny i oddał wersję 0: **+0,84 zł/h**.
3. Evaluator przeliczył dni niezależnie w Pythonie (`Fraction`): **FAIL**.
   Potwierdził poprawność danych i etykiet, lecz wykazał przedwczesne
   zaokrąglenie. Dokładna zmiana to 5/6 zł/h, po zaokrągleniu +0,83 zł/h.
4. Dyrygent zapisał kandydaturę L002 w `agentic/lekcje.md` i przekazał
   konkretną przyczynę błędu do poprawy przez Agenta od Danych.
5. Agent od Danych przeczytał L002, poprawił Annę na **+0,83 zł/h**
   i zastosował regułę do floty: **+1,04 zł/h** w pierwszym oddaniu
   dla tego drugiego przypadku.
6. Evaluator ponownie policzył dni niezależnie (`Fraction`, HALF_UP
   arytmetyką całkowitą): **PASS poprawki Anny** oraz **PASS floty**.
   Sprawdził też zgodność opisu eksperymentu z faktycznym przebiegiem.

Wynik: **FAIL → jedna poprawka → PASS → PASS na drugim przypadku**.
L002 otrzymała status **sprawdzonej na dwóch przypadkach tego samego zbioru**.

## Co zmienia się przy następnym zadaniu

Agent od Danych ma najpierw zastosować L001, potem obliczyć stawki i ich
zmianę bez wcześniejszego zaokrąglania. Etykiety tworzy dopiero do prezentacji.
Evaluator sprawdza wynik względem dokładnych danych, a nie różnicy etykiet.
Jeżeli dostępne są tylko etykiety, Agent nie odtwarza brakującej precyzji.

Zakres L002: porównywanie stawek przy dostępnych dokładnych kwotach
i dodatnich godzinach. Inne wyniki mogą wymagać innego zaokrąglenia,
np. planowane minuty jazdy zaokrąglamy w górę.

Anna i flota są dwoma przypadkami tego samego zbioru; nie sprawdziliśmy
generalizacji na nowym zbiorze ani efektu względem pracy bez lekcji.
Zapis reguły zmienia instrukcje i weryfikację, bez treningu ani zmiany wag modelu.

To streszczenie Dyrygenta z faktycznie wykonanych delegacji, nie surowy log.
`raport-dzien-4.json` pozostaje statycznym raportem Analityka;
nie jest automatyczną analizą ani werdyktem Evaluatora.

SHA-256 `kierowcy.json` w tej sesji jest zgodne z raportem dnia 4:
`bc3e328344cd4e0c2eea5c42a7ccbdf39dc95b11aaac154ea6946976975a784b`.

W tej sesji utworzono `Session_Raport.md` i dopisano L002 do
`agentic/lekcje.md`. Hash źródła i raportu dnia 4 przed i po pracy jest
identyczny. Zastane lokalne zmiany w stronie, danych i testach zachowano.
Nie wykonywano commita ani publikacji.
