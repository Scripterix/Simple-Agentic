import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { calculateGoal, getWeekWindow, summarizeDays } from '../calculations.mjs';

const source = JSON.parse(await readFile(new URL('../kierowcy.json', import.meta.url), 'utf8'));
const day = (data, zarobki = 100, liczba_godzin_dziennie = 2, liczba_przejazdow = 5) => ({
  data, zarobki, liczba_godzin_dziennie, liczba_przejazdow,
});

test('sample days: each driver has independently expected remaining days and goal minutes', () => {
  const expected = [
    { summary: { revenueCents: 215000, hours: 41, rides: 107 }, minutes: [201, 487], totalMinutes: [401, 973] },
    { summary: { revenueCents: 145000, hours: 28, rides: 74 }, minutes: [406, 599], totalMinutes: [1217, 1796] },
    { summary: { revenueCents: 155000, hours: 29.5, rides: 79 }, minutes: [362, 552], totalMinutes: [1085, 1656] },
  ];
  source.kierowcy.forEach((driver, index) => {
    const week = getWeekWindow(driver.dni);
    assert.equal(week.lastDate, index === 0 ? '2026-12-25' : '2026-12-24');
    assert.equal(week.remainingDays, index === 0 ? 2 : 3);
    assert.equal(week.nextDate, index === 0 ? '2026-12-26' : '2026-12-25');
    assert.equal(week.weekStart, '2026-12-21');
    assert.equal(week.weekEnd, '2026-12-27');
    const summary = summarizeDays(week.days);
    assert.deepEqual(summary, expected[index].summary);
    for (const [targetIndex, target] of [250000, 300000].entries()) {
      const result = calculateGoal(summary, target, week.remainingDays);
      assert.equal(result.status, 'ready');
      assert.equal(result.dailyMinutes, expected[index].minutes[targetIndex]);
      assert.equal(result.totalMinutes, expected[index].totalMinutes[targetIndex]);
      assert.equal(result.remainingCents, target - expected[index].summary.revenueCents);
    }
  });
});

test('sample data has five days for Jan, four for others, and consistent aggregates', () => {
  assert.equal(source.kierowcy.length, 3);
  for (const driver of source.kierowcy) {
    const dates = driver.dni.map(row => row.data);
    const expectedDates = ['2026-12-21', '2026-12-22', '2026-12-23', '2026-12-24'];
    if (driver.imie === 'Jan' && driver.nazwisko === 'Kowalski') expectedDates.push('2026-12-25');
    assert.equal(dates.length, expectedDates.length);
    assert.equal(new Set(dates).size, expectedDates.length);
    assert.deepEqual([...dates].sort(), expectedDates);
    const summary = summarizeDays(driver.dni);
    assert.equal(Math.round(driver.zarobki * 100), summary.revenueCents);
    assert.equal(driver.liczba_przejazdow, summary.rides);
    assert.equal(driver.liczba_godzin_tygodniowo, summary.hours);
  }
  assert.deepEqual(summarizeDays(source.kierowcy.flatMap(driver => driver.dni)), {
    revenueCents: 515000, hours: 98.5, rides: 260,
  });
});

test('new mock December 24 records preserve all original December 21–23 records', () => {
  const expectedHistory = [
    [day('2026-12-21', 400, 8, 20), day('2026-12-22', 350, 7, 18), day('2026-12-23', 450, 9, 22)],
    [day('2026-12-21', 300, 6, 15), day('2026-12-22', 420, 8, 21), day('2026-12-23', 350, 7, 18)],
    [day('2026-12-21', 380, 7.5, 19), day('2026-12-22', 430, 8, 22), day('2026-12-23', 330, 6.5, 17)],
  ];
  const expectedMockDay = [day('2026-12-24', 500, 9, 25), day('2026-12-24', 380, 7, 20), day('2026-12-24', 410, 7.5, 21)];
  source.kierowcy.forEach((driver, index) => {
    assert.deepEqual(driver.dni.filter(row => row.data <= '2026-12-23'), expectedHistory[index]);
    assert.deepEqual(driver.dni.filter(row => row.data === '2026-12-24'), [expectedMockDay[index]]);
  });
});

test('historical Jan through December 23: 520 and 720 minutes/day; exact total estimates', () => {
  const historicalDays = source.kierowcy[0].dni.filter(row => row.data <= '2026-12-23');
  const summary = summarizeDays(historicalDays);
  assert.deepEqual(summary, { revenueCents: 120000, hours: 24, rides: 60 });
  assert.deepEqual(calculateGoal(summary, 250000, 3), {
    status: 'ready', remainingCents: 130000, dailyMinutes: 520, totalMinutes: 1560,
  });
  assert.deepEqual(calculateGoal(summary, 300000, 3), {
    status: 'ready', remainingCents: 180000, dailyMinutes: 720, totalMinutes: 2160,
  });
});

test('daily records determine sums; money and decimal hours do not accumulate floating point error', () => {
  const driver = { zarobki: 999999, dni: [day('2026-12-21', 0.1, 0.1, 1), day('2026-12-22', 0.2, 0.2, 2)] };
  assert.deepEqual(summarizeDays(driver.dni), { revenueCents: 30, hours: 0.3, rides: 3 });
  assert.deepEqual(summarizeDays([]), { revenueCents: 0, hours: 0, rides: 0 });
});

test('ceiling is exact at decimal minute boundaries instead of adding a floating point minute', () => {
  assert.deepEqual(calculateGoal({ revenueCents: 100, hours: 0.07 }, 600, 7), {
    status: 'ready', remainingCents: 500, dailyMinutes: 3, totalMinutes: 21,
  });
  assert.equal(calculateGoal({ revenueCents: 300, hours: 1 }, 301, 1).dailyMinutes, 1);
});

test('goal statuses: reached first, then no-days, then no-rate', () => {
  assert.deepEqual(calculateGoal({ revenueCents: 0, hours: 0 }, 0, 0), {
    status: 'reached', remainingCents: 0, dailyMinutes: 0, totalMinutes: 0,
  });
  assert.equal(calculateGoal({ revenueCents: 300000, hours: 0 }, 250000, 0).status, 'reached');
  assert.deepEqual(calculateGoal({ revenueCents: 0, hours: 0 }, 250000, 0), {
    status: 'no-days', remainingCents: 250000, dailyMinutes: null, totalMinutes: null,
  });
  for (const summary of [{ revenueCents: 100, hours: 0 }, { revenueCents: 0, hours: 3 }]) {
    const result = calculateGoal(summary, 250000, 4);
    assert.equal(result.status, 'no-rate');
    assert.equal(result.dailyMinutes, null);
    assert.equal(result.totalMinutes, null);
  }
});

test('calendar window: unsorted dates, Sunday, year boundary and DST-independent days', () => {
  const input = [day('2026-12-23'), day('2026-12-21'), day('2026-12-20')];
  const original = JSON.stringify(input);
  const week = getWeekWindow(input);
  assert.deepEqual(week.days.map(row => row.data), ['2026-12-21', '2026-12-23']);
  assert.equal(JSON.stringify(input), original);
  const sunday = getWeekWindow([day('2026-12-27')]);
  assert.equal(sunday.remainingDays, 0);
  assert.equal(sunday.nextDate, null);
  const nextYear = getWeekWindow([day('2027-01-01')]);
  assert.equal(nextYear.weekStart, '2026-12-28');
  assert.equal(nextYear.weekEnd, '2027-01-03');
  assert.equal(nextYear.nextDate, '2027-01-02');
  assert.equal(nextYear.remainingDays, 2);
  const dstWeek = getWeekWindow([day('2026-10-24')]);
  assert.equal(dstWeek.weekEnd, '2026-10-25');
  assert.equal(dstWeek.remainingDays, 1);
  assert.equal(getWeekWindow([]), null);
});

test('records from older weeks are excluded from the goal rate', () => {
  const week = getWeekWindow([day('2026-12-20', 9000, 20, 50), day('2026-12-23', 400, 8, 20)]);
  assert.deepEqual(summarizeDays(week.days), { revenueCents: 40000, hours: 8, rides: 20 });
});

test('strict date validation rejects normalized, malformed and nonexistent dates', () => {
  for (const date of ['2026-02-29', '2026-02-30', '2026-13-01', '2026-00-01', '2026-12-00', '2026-12-32', '2026-1-01', '2026-12-23T00:00:00Z', '', null]) {
    assert.throws(() => getWeekWindow([day(date)]), /[Dd]ata/);
  }
  assert.equal(getWeekWindow([day('2024-02-29')]).lastDate, '2024-02-29');
});

test('invalid input collections and numeric fields are rejected', () => {
  for (const invalid of [null, {}, 'days', [null], [[]]]) {
    assert.throws(() => summarizeDays(invalid), /tablicą|obiektem/);
    assert.throws(() => getWeekWindow(invalid), /tablicą|obiektem/);
  }
  for (const invalid of [NaN, Infinity, -Infinity, -1, '1', null, undefined]) {
    for (const field of ['zarobki', 'liczba_godzin_dziennie', 'liczba_przejazdow']) {
      assert.throws(() => summarizeDays([{ ...day('2026-12-23'), [field]: invalid }]), /liczba/);
    }
  }
  assert.throws(() => summarizeDays([day('2026-12-23', 1.005)]), /grosza/);
  assert.throws(() => summarizeDays([day('2026-12-23', 1, 1, 1.5)]), /całkowita/);
  assert.throws(() => summarizeDays([day('2026-12-23', Number.MAX_SAFE_INTEGER)]), /zakres/);
});

test('invalid targets, day counts and summary numbers are rejected', () => {
  const summary = { revenueCents: 120000, hours: 24 };
  for (const invalid of [NaN, Infinity, -1, 1.5, '4', null, undefined, Number.MAX_SAFE_INTEGER + 1]) {
    assert.throws(() => calculateGoal(summary, invalid, 4), /Cel/);
    assert.throws(() => calculateGoal(summary, 250000, invalid), /dni/);
  }
  assert.throws(() => calculateGoal(null, 250000, 4), /Podsumowanie/);
  assert.throws(() => calculateGoal({ revenueCents: 1.5, hours: 1 }, 250000, 4), /Obrót/);
  assert.throws(() => calculateGoal({ revenueCents: 100, hours: NaN }, 250000, 4), /godzin/);
});
