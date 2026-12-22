// 設計: DAT-changelog
import { expect, test } from 'vitest';

import { changelogSource } from './changelog';

test('CHANGELOG.md は、日付の見出しごとに全部の件を並べる', () => {
  const source = changelogSource([
    { date: '2026-12-22', kind: 'feat', summary: '画面を足す' },
    { date: '2026-12-22', kind: 'fix', summary: '直す' },
    { date: '2026-02-06', kind: 'init', summary: '作り始める' },
  ]);
  expect(source).toContain('## 2026-12-22\n\n- feat: 画面を足す\n- fix: 直す\n\n## 2026-02-06\n');
});
