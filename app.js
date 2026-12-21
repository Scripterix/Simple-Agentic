const refreshButton = document.querySelector('#refresh');
const status = document.querySelector('#status');
const dashboard = document.querySelector('#dashboard');
const driversContainer = document.querySelector('#drivers');
const driverTemplate = document.querySelector('#driver-template');

const numberFormat = new Intl.NumberFormat('pl-PL', { maximumFractionDigits: 2 });
const shortDateFormat = new Intl.DateTimeFormat('pl-PL', { day: '2-digit', month: '2-digit' });
const fullDateFormat = new Intl.DateTimeFormat('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' });

function displayData(data) {
  const moneyFormat = new Intl.NumberFormat('pl-PL', { style: 'currency', currency: data.waluta });
  const totals = { earnings: 0, rides: 0, hours: 0 };
  const dates = new Set();
  const cards = document.createDocumentFragment();

  for (const driver of data.kierowcy) {
    const card = driverTemplate.content.cloneNode(true);
    const fullName = `${driver.imie} ${driver.nazwisko}`;

    // Text from the JSON is inserted as text, never as HTML.
    card.querySelector('h3').textContent = fullName;
    card.querySelector('.avatar').textContent = `${driver.imie.charAt(0)}${driver.nazwisko.charAt(0)}`;
    card.querySelector('.driver-earnings').textContent = moneyFormat.format(driver.zarobki);
    card.querySelector('.driver-hours').textContent = `${numberFormat.format(driver.liczba_godzin_tygodniowo)} h`;
    card.querySelector('.driver-rides').textContent = numberFormat.format(driver.liczba_przejazdow);
    card.querySelector('caption').textContent = `Dane dzienne: ${fullName}`;

    for (const day of [...driver.dni].sort((a, b) => a.data.localeCompare(b.data))) {
      const row = document.createElement('tr');
      const date = new Date(`${day.data}T12:00:00`);
      const values = [shortDateFormat.format(date), moneyFormat.format(day.zarobki), numberFormat.format(day.liczba_przejazdow), numberFormat.format(day.liczba_godzin_dziennie)];

      for (const value of values) {
        const cell = document.createElement('td');
        cell.textContent = value;
        row.append(cell);
      }

      card.querySelector('tbody').append(row);
      dates.add(day.data);
      totals.hours += day.liczba_godzin_dziennie;
    }

    totals.earnings += driver.zarobki;
    totals.rides += driver.liczba_przejazdow;
    cards.append(card);
  }

  const sortedDates = [...dates].sort();
  const formattedDates = sortedDates.map(date => fullDateFormat.format(new Date(`${date}T12:00:00`)));
  const period = formattedDates.length > 1 ? `${formattedDates[0]} – ${formattedDates.at(-1)}` : formattedDates[0];

  driversContainer.replaceChildren(cards);
  document.querySelector('#total-earnings').textContent = moneyFormat.format(totals.earnings);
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
  } catch (error) {
    status.classList.add('error');
    status.textContent = `Nie udało się wyświetlić danych. ${error.message}`;
  } finally {
    refreshButton.disabled = false;
  }
}

refreshButton.addEventListener('click', loadData);
loadData();
