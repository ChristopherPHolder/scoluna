import { dayOf, startOfDay } from './days';
import { firstNames } from './first-names';

describe('first names', () => {
  const call = (...names: string[]) => [
    ...firstNames(names.map((name, id) => ({ id: String(id), name }))).values(),
  ];

  it('leaves surnames out, and tells two alike apart', () => {
    expect(call('Ida Huber', 'Leo')).toEqual(['Ida', 'Leo']);
    expect(call('Mia Huber', 'Mia Auer', 'Leo B')).toEqual(['Mia H.', 'Mia A.', 'Leo']);
    expect(call('Mia', 'Mia', 'Mia Öz')).toEqual(['Mia (1)', 'Mia (2)', 'Mia Ö.']);
  });
});

describe('days', () => {
  it('starts a day at midnight there, also when the clocks change', () => {
    const start = (day: string, zone: string) => new Date(startOfDay(day, zone)!).toISOString();
    expect(start('2027-01-04', 'Europe/Vienna')).toBe('2027-01-03T23:00:00.000Z');
    expect(start('2027-07-04', 'Europe/Vienna')).toBe('2027-07-03T22:00:00.000Z');
    expect(start('2027-03-28', 'Europe/Vienna')).toBe('2027-03-27T23:00:00.000Z');
    expect(start('2027-03-29', 'Europe/Vienna')).toBe('2027-03-28T22:00:00.000Z');
    expect(start('2027-01-04', 'America/New_York')).toBe('2027-01-04T05:00:00.000Z');
    expect(start('2027-01-04', 'Pacific/Auckland')).toBe('2027-01-03T11:00:00.000Z');
  });

  it('knows which day it is there, and what is no day', () => {
    expect(dayOf(Date.parse('2027-01-03T23:00:00Z'), 'Europe/Vienna')).toBe('2027-01-04');
    expect(dayOf(Date.parse('2027-01-03T22:59:59Z'), 'Europe/Vienna')).toBe('2027-01-03');
    for (const bad of ['2027-02-30', 'tomorrow', '2027-1-4', ''])
      expect(startOfDay(bad, 'Europe/Vienna')).toBeNull();
  });
});
