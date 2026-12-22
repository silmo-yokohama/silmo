// 仕様: SCR-terminal
import { describe, expect, test } from 'vitest';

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
