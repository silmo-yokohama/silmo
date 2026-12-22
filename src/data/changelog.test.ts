// 設計: DAT-changelog
import { expect, test } from 'vitest';

import { CHANGE_KINDS } from '@/domain/changelog';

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
