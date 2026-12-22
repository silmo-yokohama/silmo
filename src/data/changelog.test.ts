// 設計: DAT-changelog
import { expect, test } from 'vitest';

import { CHANGE_KINDS, changeHash } from '@/domain/changelog';
import { listFiles } from '@/domain/files';

import { CHANGELOG } from './changelog';

test('更新履歴は新しい順で、種類は決めたもの、ファイルはツリーにあるものだけを使う', () => {
  const files = listFiles([], []).map(({ file }) => file);
  const dates = CHANGELOG.map(({ date }) => date);
  expect(dates).toEqual([...dates].sort().reverse());
  for (const change of CHANGELOG) {
    expect(change.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(CHANGE_KINDS).toContain(change.kind);
    expect(change.summary).toMatch(/^[^\n]+$/);
    expect(files).toContain(change.file);
  }
});

test('コミットに見せる番号は、どの1件とも重ならない', () => {
  const hashes = CHANGELOG.map(changeHash);
  expect(new Set(hashes).size).toBe(hashes.length);
  for (const hash of hashes) expect(hash).toMatch(/^[0-9a-f]{7}$/);
});
