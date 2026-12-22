// 設計: DAT-changelog
import { expect, test } from 'vitest';

import { CHANGE_KINDS, changelogSource } from '@/domain/changelog';

import { CHANGELOG } from './changelog';

test('更新履歴は新しい順で、種類は決めたものだけを使う', () => {
  const dates = CHANGELOG.map(({ date }) => date);
  expect(dates).toEqual([...dates].sort().reverse());
  for (const change of CHANGELOG) {
    expect(change.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(CHANGE_KINDS).toContain(change.kind);
    expect(change.summary).toMatch(/^[^\n]+$/);
  }
});

test('CHANGELOG.md は、日付の見出しごとに全部の件を並べる', () => {
  const source = changelogSource([
    { date: '2026-12-22', kind: 'feat', summary: '画面を足す' },
    { date: '2026-12-22', kind: 'fix', summary: '直す' },
    { date: '2026-02-06', kind: 'init', summary: '作り始める' },
  ]);
  expect(source).toContain('## 2026-12-22\n\n- feat: 画面を足す\n- fix: 直す\n\n## 2026-02-06\n');
});
