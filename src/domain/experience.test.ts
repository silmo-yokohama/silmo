// 仕様: SCR-skills
import { describe, expect, test } from 'vitest';

import { countMonths, countSkillUsage, formatLastUsed, formatYears } from './experience';

const NOW = '2026-12';

describe('期間の数え方', () => {
  test('重なった月は1回だけ数える', () => {
    const periods = [
      { start: '2020-01', end: '2020-12' },
      { start: '2020-07', end: '2021-06' },
    ] as const;
    expect(countMonths(periods, NOW)).toBe(18);
    expect(formatYears(18)).toBe('1年');
  });

  test('進行中は今月まで数える', () => {
    expect(countMonths([{ start: '2025-10' }], NOW)).toBe(15);
    expect(formatYears(15)).toBe('1年');
  });

  test('1年に満たなければ「1年未満」と出し、ちょうど12か月で1年になる', () => {
    const months = countMonths([{ start: '2026-05', end: '2026-12' }], NOW);
    expect(months).toBe(8);
    expect(formatYears(months)).toBe('1年未満');
    expect(formatYears(11)).toBe('1年未満');
    expect(formatYears(12)).toBe('1年');
  });

  test('1か月だけの仕事も1か月と数え、空なら0か月になる', () => {
    expect(countMonths([{ start: '2026-05', end: '2026-05' }], NOW)).toBe(1);
    expect(countMonths([], NOW)).toBe(0);
  });
});

describe('スキルごとの経験', () => {
  const works = [
    { period: { start: '2020-01', end: '2020-12' }, skills: ['Go', 'AWS'] },
    { period: { start: '2022-01', end: '2022-03' }, skills: ['Go'] },
    { period: { start: '2026-01' }, skills: ['AWS'] },
  ] as const;

  test('そのスキルを使った業務経歴の期間だけを数え、最後に使った年月を返す', () => {
    expect(countSkillUsage(works, 'Go', NOW)).toEqual({ months: 15, lastUsed: '2022-03' });
  });

  test('進行中の業務経歴で使っていれば、最後に使った時期は「現在」になる', () => {
    const usage = countSkillUsage(works, 'AWS', NOW);
    expect(usage).toEqual({ months: 24, lastUsed: 'now' });
    expect(formatLastUsed(usage.lastUsed)).toBe('現在');
  });

  test('業務で使っていないスキルは、0か月で、時期を出さない', () => {
    const usage = countSkillUsage(works, 'PHP', NOW);
    expect(usage).toEqual({ months: 0, lastUsed: null });
    expect(formatLastUsed(usage.lastUsed)).toBe('-');
  });
});
