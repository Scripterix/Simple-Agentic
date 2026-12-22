import { summarizeDays, getWeekWindow, calculateGoal } from './calculations.mjs';

const refreshButton = document.querySelector('#refresh');
const status = document.querySelector('#status');
const dashboard = document.querySelector('#dashboard');
const driversContainer = document.querySelector('#drivers');
const driverTemplate = document.querySelector('#driver-template');

const numberFormat = new Intl.NumberFormat('pl-PL', { maximumFractionDigits: 2 });
const shortDateFormat = new Intl.DateTimeFormat('pl-PL', { day: '2-digit', month: '2-digit', timeZone: 'UTC' });
const fullDateFormat = new Intl.DateTimeFormat('pl-PL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const plannedDaysByDriver = new Map();

function displayDate(date) {
  return fullDateFormat.format(new Date(`${date}T12:00:00Z`));
}

function formatMinutes(minutes) {
  return `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, '0')} min`;
}

// Compare the saved evaluation with its actual input, independently of JSON key order.
function dataSnapshot(value) {
  if (Array.isArray(value)) return value.map(dataSnapshot);
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(Object.keys(value).sort().map(key => [key, dataSnapshot(value[key])]));
  }
  return value;
}

async function displayAgentReport(data) {
  const verdict = document.querySelector('#report-verdict');
  const reportStatus = document.querySelector('#report-status');
  const content = document.querySelector('#report-content');
  content.hidden = true;
  verdict.className = 'report-verdict';
  verdict.textContent = 'Wczytywanie';
  reportStatus.textContent = 'Wczytywanie zapisu pracy zespołu…';

  try {
    const response = await fetch('agentic/raport-dzien-4.json', { cache: 'no-store' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const report = await response.json();
    if (!Array.isArray(report.kierowcy) || !report.flota?.przed || !report.flota?.po || !report.porownanie) {
      throw new Error('Niepoprawny format raportu.');
    }

    const current = data.kierowcy.length === report.kierowcy.length && report.kierowcy.every((driver, index) => {
      const currentDays = summarizeDays(data.kierowcy[index].dni);
      return driver.kierowca === `${data.kierowcy[index].imie} ${data.kierowcy[index].nazwisko}`
        && currentDays.revenueCents === driver.po[0] && currentDays.hours === driver.po[1] && currentDays.rides === driver.po[2];
    });
    const moneyFormat = new Intl.NumberFormat('pl-PL', { style: 'currency', currency: data.waluta });
    verdict.textContent = current ? report.rola : 'NIEAKTUALNY';
    verdict.classList.add(current ? 'report-approved' : 'report-attention');
    reportStatus.textContent = current
      ? 'Zapis analizy Analityka. L001: podsumowania pochodzą z kompletnych dni. Wartości z 24 grudnia są przykładowe.'
      : 'Dane kierowców różnią się od zakresu zapisanego w raporcie. Poniżej historyczny raport; zmiana nie uruchamia agentów ponownie.';
    document.querySelector('#report-meta').textContent = `Analiza z ${displayDate(report.data_analizy)}. Przed: dane do ${displayDate(report.porownanie.przed.slice(-10))} · po: dane do ${displayDate(report.porownanie.po.slice(-10))}. ${report.metoda}`;

    const agents = document.createDocumentFragment();
    for (const agent of [{ rola: report.rola, raport: report.wniosek }, { rola: 'Przyrost floty 24.12', raport: `+${moneyFormat.format(report.flota.przyrost_24_12[0] / 100)} obrotu, +${numberFormat.format(report.flota.przyrost_24_12[1])} h, +${numberFormat.format(report.flota.przyrost_24_12[2])} przejazdów.` }, { rola: 'Stawka floty', raport: `${report.flota.wyswietlenie.przed} → ${report.flota.wyswietlenie.po} zł/h (${report.flota.wyswietlenie.zmiana} zł/h).` }]) {
      const article = document.createElement('article');
      const heading = document.createElement('h3');
      const text = document.createElement('p');
      heading.textContent = agent.rola;
      text.textContent = agent.raport;
      article.append(heading, text);
      agents.append(article);
    }
    document.querySelector('#report-agents').replaceChildren(agents);

    const rows = document.createDocumentFragment();
    for (const driver of report.kierowcy) {
      const row = document.createElement('tr');
      const values = [
        driver.kierowca,
        `${moneyFormat.format(driver.po[0] / 100)} (+${moneyFormat.format(driver.przyrost_24_12[0] / 100)})`,
        `${numberFormat.format(driver.po[1])} h (+${numberFormat.format(driver.przyrost_24_12[1])})`,
        `${numberFormat.format(driver.po[2])} (+${numberFormat.format(driver.przyrost_24_12[2])})`,
        `${driver.wyswietlenie.przed} → ${driver.wyswietlenie.po} (${driver.wyswietlenie.zmiana})`,
        formatMinutes(driver.minuty_dziennie.cel_2500),
        formatMinutes(driver.minuty_dziennie.cel_3000),
      ];
      for (const [index, value] of values.entries()) {
        const cell = document.createElement(index === 0 ? 'th' : 'td');
        if (index === 0) cell.scope = 'row';
        cell.textContent = value;
        row.append(cell);
      }
      rows.append(row);
    }
    document.querySelector('#report-results').replaceChildren(rows);
    document.querySelector('#report-overview').textContent = `Flota: ${moneyFormat.format(report.flota.po[0] / 100)} obrotu (+${moneyFormat.format(report.flota.przyrost_24_12[0] / 100)}) · ${numberFormat.format(report.flota.po[1])} h (+${numberFormat.format(report.flota.przyrost_24_12[1])}) · ${numberFormat.format(report.flota.po[2])} przejazdów (+${numberFormat.format(report.flota.przyrost_24_12[2])}). Stawka: ${report.flota.wyswietlenie.przed} → ${report.flota.wyswietlenie.po} zł/h (${report.flota.wyswietlenie.zmiana} zł/h).`;
    document.querySelector('#report-caption').textContent = `Porównanie po przykładowym dniu ${displayDate(report.porownanie.dodany_dzien)}; prognoza na trzy kolejne dni.`;
    document.querySelector('#report-note').textContent = `Prognoza zakłada 3 dni, ${displayDate(report.prognoza.od)}–${displayDate(report.prognoza.do)}. Zmiana stawki jest liczona przed zaokrągleniem wartości do wyświetlenia. ${report.uwaga_o_zaokragleniach} To statyczny zapis analizy Analityka z tej sesji; suwaki dni w kartach wyżej przeliczają JavaScript i nie uruchamiają agentów. Tabelę raportu na telefonie można przesuwać poziomo.`;
    content.hidden = false;
  } catch (error) {
    verdict.textContent = 'BRAK RAPORTU';
    verdict.classList.add('report-attention');
    reportStatus.textContent = `Nie udało się wczytać raportu zespołu (${error.message}). Dane kierowców są wyświetlane niezależnie.`;
  }
}

function displayForecast(card, driver, moneyFormat) {
  const week = getWeekWindow(driver.dni);
  const weekSummary = summarizeDays(week?.days ?? []);
  const maxDays = week?.remainingDays ?? 0;
  const driverKey = JSON.stringify([driver.imie, driver.nazwisko, week?.lastDate]);
  const input = card.querySelector('.remaining-days');
  const error = card.querySelector('.days-error');

  card.querySelector('.driver-rate').textContent = weekSummary.hours > 0
    ? `${moneyFormat.format(weekSummary.revenueCents / weekSummary.hours / 100)}/h`
    : 'Brak danych';
  card.querySelector('.forecast-period').textContent = week
    ? (maxDays > 0 ? `${displayDate(week.nextDate)} – ${displayDate(week.weekEnd)}` : `Tydzień zakończony: ${displayDate(week.weekEnd)}`)
    : 'Brak zapisanych dni';
  card.querySelector('.forecast-baseline').textContent = week
    ? `Stan na ${displayDate(week.lastDate)}: ${moneyFormat.format(weekSummary.revenueCents / 100)} z ${numberFormat.format(weekSummary.hours)} h w tym tygodniu.`
    : 'Dodaj dane dzienne, aby wyznaczyć stawkę i prognozę.';

  input.max = String(maxDays);
  input.value = String(Math.min(plannedDaysByDriver.get(driverKey) ?? maxDays, maxDays));
  input.disabled = maxDays === 0;

  function updateGoals() {
    const days = Number(input.value);
    const valid = input.value !== '' && Number.isInteger(days) && days >= 0 && days <= maxDays;
    input.setAttribute('aria-invalid', String(!valid));
    error.hidden = valid;
    error.textContent = `Podaj całkowitą liczbę dni od 0 do ${maxDays}.`;
    if (valid) plannedDaysByDriver.set(driverKey, days);

    for (const row of card.querySelectorAll('.goal-row')) {
      const targetCents = Number(row.dataset.target);
      const time = row.querySelector('.goal-time');
      const remaining = row.querySelector('.goal-remaining');
      const warning = row.querySelector('.goal-warning');
      row.querySelector('.goal-value').textContent = moneyFormat.format(targetCents / 100);
      warning.hidden = true;

      if (!valid || !week) {
        time.textContent = '—';
        remaining.textContent = valid ? 'Brak danych do prognozy.' : 'Podaj poprawną liczbę dni.';
        continue;
      }

      const goal = calculateGoal(weekSummary, targetCents, days);
      remaining.textContent = `Brakuje ${moneyFormat.format(goal.remainingCents / 100)} obrotu`;

      if (goal.status === 'reached') {
        time.textContent = 'Cel osiągnięty';
      } else if (goal.status === 'no-days') {
        time.textContent = 'Brak dni na realizację celu';
      } else if (goal.status === 'no-rate') {
        time.textContent = 'Brak dodatniej stawki do prognozy';
      } else {
        time.textContent = `${formatMinutes(goal.dailyMinutes)} / dzień`;
        warning.hidden = goal.dailyMinutes <= 24 * 60;
      }
    }
  }

  input.addEventListener('input', updateGoals);
  updateGoals();
}

function displayData(data) {
  const moneyFormat = new Intl.NumberFormat('pl-PL', { style: 'currency', currency: data.waluta });
  const totals = { revenueCents: 0, rides: 0, hours: 0 };
  const dates = new Set();
  const cards = document.createDocumentFragment();

  for (const driver of data.kierowcy) {
    const card = driverTemplate.content.firstElementChild.cloneNode(true);
    const fullName = `${driver.imie} ${driver.nazwisko}`;
    const summary = summarizeDays(driver.dni);

    // Text from the JSON is inserted as text, never as HTML.
    card.querySelector('h3').textContent = fullName;
    card.querySelector('.avatar').textContent = `${driver.imie.charAt(0)}${driver.nazwisko.charAt(0)}`;
    card.querySelector('.driver-earnings').textContent = moneyFormat.format(summary.revenueCents / 100);
    card.querySelector('.driver-hours').textContent = `${numberFormat.format(summary.hours)} h`;
    card.querySelector('.driver-rides').textContent = numberFormat.format(summary.rides);
    card.querySelector('caption').textContent = `Dane dzienne: ${fullName}`;
    card.querySelector('.driver-forecast').setAttribute('aria-label', `Plan obrotu: ${fullName}`);

    const mismatches = [];
    if (Math.round(driver.zarobki * 100) !== summary.revenueCents) mismatches.push('obrót');
    if (driver.liczba_przejazdow !== summary.rides) mismatches.push('przejazdy');
    if (Math.abs(driver.liczba_godzin_tygodniowo - summary.hours) > 1e-9 || !Number.isFinite(driver.liczba_godzin_tygodniowo)) mismatches.push('godziny');
    if (mismatches.length) {
      const warning = card.querySelector('.driver-warning');
      warning.hidden = false;
      warning.textContent = `Podsumowanie pliku różni się od dni (${mismatches.join(', ')}). Wyświetlamy wyniki z dni.`;
    }

    displayForecast(card, driver, moneyFormat);

    for (const day of [...driver.dni].sort((a, b) => a.data.localeCompare(b.data))) {
      const row = document.createElement('tr');
      const date = new Date(`${day.data}T12:00:00Z`);
      const values = [shortDateFormat.format(date), moneyFormat.format(day.zarobki), numberFormat.format(day.liczba_przejazdow), numberFormat.format(day.liczba_godzin_dziennie)];

      for (const value of values) {
        const cell = document.createElement('td');
        cell.textContent = value;
        row.append(cell);
      }

      card.querySelector('tbody').append(row);
      dates.add(day.data);
    }

    totals.revenueCents += summary.revenueCents;
    totals.rides += summary.rides;
    totals.hours += summary.hours;
    cards.append(card);
  }

  const sortedDates = [...dates].sort();
  const formattedDates = sortedDates.map(displayDate);
  const period = formattedDates.length > 1 ? `${formattedDates[0]} – ${formattedDates.at(-1)}` : formattedDates[0];

  driversContainer.replaceChildren(cards);
  document.querySelector('#total-earnings').textContent = moneyFormat.format(totals.revenueCents / 100);
  document.querySelector('#total-rides').textContent = numberFormat.format(totals.rides);
  document.querySelector('#total-hours').textContent = `${numberFormat.format(totals.hours)} h`;
  document.querySelector('#period').textContent = period || 'Brak zapisanych dni';
}

async function loadData() {
  refreshButton.disabled = true;
  dashboard.hidden = true;
  status.hidden = false;
  status.classList.remove('error');
  status.textContent = 'Wczytywanie danych…';

  try {
    if (location.protocol === 'file:') {
      throw new Error('Uruchom w folderze projektu: python -m http.server 8000 --bind 127.0.0.1, a następnie otwórz http://localhost:8000.');
    }

    const response = await fetch('kierowcy.json', { cache: 'no-store' });
    if (!response.ok) throw new Error(`Nie można wczytać kierowcy.json (HTTP ${response.status}).`);
    const data = await response.json();
    if (!Array.isArray(data.kierowcy) || typeof data.waluta !== 'string') {
      throw new Error('Plik powinien zawierać walutę oraz tablicę kierowcy.');
    }

    displayData(data);
    dashboard.hidden = false;
    status.textContent = data.kierowcy.length ? `Wczytano kierowców: ${data.kierowcy.length}.` : 'Brak kierowców w pliku.';
    status.hidden = data.kierowcy.length > 0;
    await displayAgentReport(data);
  } catch (error) {
    status.classList.add('error');
    status.textContent = `Nie udało się wyświetlić danych. ${error.message}`;
  } finally {
    refreshButton.disabled = false;
  }
}

refreshButton.addEventListener('click', loadData);
loadData();
