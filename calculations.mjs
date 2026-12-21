const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_SAFE_BIGINT = BigInt(Number.MAX_SAFE_INTEGER);

function nonnegativeNumber(value, label) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    throw new TypeError(`${label}: wymagana jest skończona, nieujemna liczba.`);
  }
  return value;
}

function nonnegativeInteger(value, label) {
  nonnegativeNumber(value, label);
  if (!Number.isSafeInteger(value)) {
    throw new TypeError(`${label}: wymagana jest nieujemna, bezpieczna liczba całkowita.`);
  }
  return value;
}

function requireDays(days) {
  if (!Array.isArray(days)) throw new TypeError('Dni muszą być tablicą.');
  for (const day of days) {
    if (!day || typeof day !== 'object' || Array.isArray(day)) {
      throw new TypeError('Każdy dzień musi być obiektem.');
    }
  }
}

// Number.toString() preserves the supplied decimal value. Integer arithmetic
// avoids both floating point money sums and spurious ceil(...)=N+1 minutes.
function decimalParts(value) {
  const [mantissa, exponent = '0'] = value.toString().toLowerCase().split('e');
  const decimals = (mantissa.split('.')[1] || '').length;
  let units = BigInt(mantissa.replace('.', ''));
  let scale = decimals - Number(exponent);
  if (scale < 0) {
    units *= 10n ** BigInt(-scale);
    scale = 0;
  }
  return { units, scale };
}

function safeNumber(value, label) {
  if (value > MAX_SAFE_BIGINT) throw new RangeError(`${label}: wynik przekracza bezpieczny zakres liczb.`);
  return Number(value);
}

function moneyToCents(value, label) {
  nonnegativeNumber(value, label);
  const { units, scale } = decimalParts(value);
  const denominator = 10n ** BigInt(scale);
  const numerator = units * 100n;
  if (numerator % denominator !== 0n) {
    throw new RangeError(`${label}: kwota musi być podana z dokładnością do grosza.`);
  }
  return BigInt(safeNumber(numerator / denominator, label));
}

function ceilRatio(numerator, denominator) {
  return safeNumber((numerator + denominator - 1n) / denominator, 'Liczba minut');
}

/** Summarize daily records; aggregate driver fields are never read. */
export function summarizeDays(days) {
  requireDays(days);
  let cents = 0n;
  let rides = 0n;
  let hourUnits = 0n;
  let hourScale = 0;

  for (const [index, day] of days.entries()) {
    const label = `Dzień ${index + 1}`;
    cents += moneyToCents(day.zarobki, `${label}, zarobki`);
    rides += BigInt(nonnegativeInteger(day.liczba_przejazdow, `${label}, przejazdy`));
    const hours = decimalParts(nonnegativeNumber(day.liczba_godzin_dziennie, `${label}, godziny`));
    const scale = Math.max(hourScale, hours.scale);
    hourUnits = hourUnits * 10n ** BigInt(scale - hourScale)
      + hours.units * 10n ** BigInt(scale - hours.scale);
    hourScale = scale;
  }

  const hours = Number(`${hourUnits}e-${hourScale}`);
  if (!Number.isFinite(hours)) throw new RangeError('Godziny: suma przekracza zakres liczb.');
  return {
    revenueCents: safeNumber(cents, 'Suma zarobków'),
    hours,
    rides: safeNumber(rides, 'Suma przejazdów'),
  };
}

function parseDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new TypeError('Data dnia musi mieć format YYYY-MM-DD.');
  }
  const timestamp = Date.parse(`${value}T00:00:00.000Z`);
  if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString().slice(0, 10) !== value) {
    throw new RangeError(`Niepoprawna data dnia: ${value}.`);
  }
  return timestamp;
}

function isoDate(timestamp) {
  const value = new Date(timestamp).toISOString().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new RangeError('Zakres tygodnia wykracza poza daty YYYY-MM-DD.');
  }
  return value;
}

/** Calendar Monday–Sunday window anchored to the latest record, never today. */
export function getWeekWindow(days) {
  requireDays(days);
  if (days.length === 0) return null;

  const datedDays = days.map(day => ({ day, timestamp: parseDate(day.data) }));
  datedDays.sort((a, b) => a.timestamp - b.timestamp);
  const lastTimestamp = datedDays.at(-1).timestamp;
  const mondayOffset = (new Date(lastTimestamp).getUTCDay() + 6) % 7;
  const startTimestamp = lastTimestamp - mondayOffset * DAY_MS;
  const endTimestamp = startTimestamp + 6 * DAY_MS;
  const remainingDays = 6 - mondayOffset;

  return {
    lastDate: isoDate(lastTimestamp),
    weekStart: isoDate(startTimestamp),
    weekEnd: isoDate(endTimestamp),
    nextDate: remainingDays > 0 ? isoDate(lastTimestamp + DAY_MS) : null,
    remainingDays,
    days: datedDays.filter(({ timestamp }) => timestamp >= startTimestamp && timestamp <= endTimestamp).map(({ day }) => day),
  };
}

/** Estimate minutes at the unrounded historical revenue/hour rate. */
export function calculateGoal(summary, targetCents, remainingDays) {
  if (!summary || typeof summary !== 'object' || Array.isArray(summary)) {
    throw new TypeError('Podsumowanie musi być obiektem.');
  }
  nonnegativeInteger(summary.revenueCents, 'Obrót w groszach');
  nonnegativeNumber(summary.hours, 'Liczba godzin');
  nonnegativeInteger(targetCents, 'Cel w groszach');
  nonnegativeInteger(remainingDays, 'Liczba pozostałych dni');

  const remainingCents = Math.max(0, targetCents - summary.revenueCents);
  if (remainingCents === 0) {
    return { status: 'reached', remainingCents: 0, dailyMinutes: 0, totalMinutes: 0 };
  }
  if (remainingDays === 0) {
    return { status: 'no-days', remainingCents, dailyMinutes: null, totalMinutes: null };
  }
  if (summary.revenueCents === 0 || summary.hours === 0) {
    return { status: 'no-rate', remainingCents, dailyMinutes: null, totalMinutes: null };
  }

  const hours = decimalParts(summary.hours);
  const numerator = BigInt(remainingCents) * hours.units * 60n;
  const denominator = BigInt(summary.revenueCents) * 10n ** BigInt(hours.scale);
  return {
    status: 'ready',
    remainingCents,
    dailyMinutes: ceilRatio(numerator, denominator * BigInt(remainingDays)),
    totalMinutes: ceilRatio(numerator, denominator),
  };
}
