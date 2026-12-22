// 仕様: SCR-work
import { expect, test } from 'vitest';

import { formatPeriod, toMonthIndex, toYearMonth } from './year-month';

test('日本の年月にする。世界標準時では前の月でも、日本で月が変わっていれば新しい月になる', () => {
  expect(toYearMonth(new Date('2024-08-31T15:00:00.000Z'))).toBe('2024-09');
  expect(toYearMonth(new Date('2024-08-31T14:59:59.000Z'))).toBe('2024-08');
  expect(toYearMonth(new Date('2024-12-31T15:00:00.000Z'))).toBe('2025-01');
});

test('期間は年月まで出し、終わりがなければ「現在」と出す', () => {
  expect(formatPeriod({ start: '2024-04', end: '2025-03' })).toBe('2024-04 → 2025-03');
  expect(formatPeriod({ start: '2024-04' })).toBe('2024-04 → 現在');
});

test('形の違う年月は受け付けない', () => {
  expect(() => toMonthIndex('2024-4')).toThrow('年月の形が違います');
});
