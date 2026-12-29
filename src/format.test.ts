import dayjs from 'dayjs';
import { describe, expect, it } from 'vitest';
import { endTime, ISO, isWholePhone, monthGrid, nextWeekday, phoneDigits, safeNext, timeOptions } from './format';

describe('dates and times', () => {
  it('covers a month with whole weeks starting on Sunday', () => {
    const days = monthGrid(dayjs('2027-01-15'));
    expect(days[0].format(ISO)).toBe('2026-12-27');
    expect(days.at(-1)!.format(ISO)).toBe('2027-02-06');
    expect(days.length % 7).toBe(0);
  });
  it('finds the next weekday, never today', () => {
    const tuesday = dayjs('2026-12-29');
    expect(nextWeekday(2, tuesday).format(ISO)).toBe('2027-01-05');
    expect(nextWeekday(3, tuesday).format(ISO)).toBe('2026-12-30');
    expect(nextWeekday(0, tuesday).format(ISO)).toBe('2027-01-03');
  });
  it('adds up time', () => {
    expect(endTime('09:30', 150)).toBe('12:00');
    expect(timeOptions(8, 9)).toEqual(['08:00', '08:30', '09:00']);
  });
});

describe('safeNext', () => {
  it('stays inside the app', () => {
    expect(safeNext('/search?city=ashdod')).toBe('/search?city=ashdod');
    for (const bad of [null, '', 'https://evil.example', '//evil.example', '/\\evil.example', 'javascript:alert(1)']) {
      expect(safeNext(bad)).toBeNull();
    }
  });
});

describe('phones', () => {
  it('reads every spelling of a number the same way', () => {
    for (const phone of ['050-1234567', '+972 50-123-4567', '0501234567']) expect(phoneDigits(phone)).toBe('0501234567');
  });
  it('knows when a number is complete', () => {
    expect(['0501234567', '086123456'].every(isWholePhone)).toBe(true);
    expect(['050123456', '05012345678', '1234567890', ''].some(isWholePhone)).toBe(false);
  });
});
