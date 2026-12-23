// 仕様: SCR-terminal
import { describe, expect, test } from 'vitest';

import { getProfile } from '@/data/profile';
import { BUGFIX_BRANCHES, filesOnlyOn } from '@/domain/branches';
import { listFiles } from '@/domain/files';
import { reindent } from '@/domain/indent';
import { FIXED_SOURCES } from '@/domain/fixed-sources';
import { virtualSources } from '@/domain/repository-files';

import { getSource, listSourceFiles } from './sources';

describe('cat で出すソース', () => {
  test('住所のあるファイルは、全部中身を返す', async () => {
    const files = await listSourceFiles();
    expect(files).toContain('works/README.md');
    expect(files).not.toContain('package.json');
    for (const file of files) expect(await getSource(file), file).toBeTruthy();
  });

  test('知らない名前と、フォルダを抜けようとする名前には返さない', async () => {
    for (const file of ['nope.md', 'works/nope.md', '../.env', 'works/../../package.json', '']) {
      expect(await getSource(file), file).toBeNull();
    }
  });
});

test('住所のないファイルは、バグったファイルも含めて、全部に中身がある', async () => {
  const sources = { ...FIXED_SOURCES, ...virtualSources(await getProfile(), 1, '1.0.0') };
  const files = [
    // 設定（hidden）の中身は、見る人ごとに違うので、画面で作る
    ...listFiles([], []).filter(({ path, hidden }) => path === null && !hidden),
    ...BUGFIX_BRANCHES.flatMap(({ name }) => filesOnlyOn(name)),
  ];
  expect(files.length).toBeGreaterThan(0);
  for (const { file } of files) expect(sources[file], file).toBeTruthy();
});

test('字下げのある実物のソースは、4つに広げて2つに戻すと、元と同じになる', async () => {
  const virtual = virtualSources(await getProfile(), 1, '1.0.0');
  const sources = [await getSource('skills.yml'), virtual['compose.yaml'], virtual['package.json']];
  for (const source of sources) {
    expect(reindent(source ?? '', 4)).not.toBe(source);
    expect(reindent(reindent(source ?? '', 4), 2)).toBe(source);
  }
});
