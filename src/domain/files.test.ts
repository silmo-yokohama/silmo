// 仕様: SCR-common
import { describe, expect, test } from 'vitest';

import { EDITOR_BASE, fromPathname, listFiles, toHref, toPath, toTree } from './files';

describe('ファイルの道筋と住所', () => {
  test.each([
    ['README.md', '/'],
    ['works/README.md', '/works'],
    ['works/ec-renewal.md', '/works/ec-renewal'],
    ['works/xaGd8j-vO.md', '/works/xaGd8j-vO'],
    ['CONTACT.md', '/contact'],
    ['learning.md', '/learning'],
    ['skills.yml', '/skills.yml'],
  ])('%s の住所は %s', (file, path) => {
    expect(toPath(file)).toBe(path);
  });

  test('画面の住所にして、元に戻せる。/readme は / と同じファイルになる', () => {
    for (const path of ['/', '/works', '/works/a', '/skills.yml']) {
      expect(fromPathname(toHref(path))).toBe(path);
    }
    expect(fromPathname(`${EDITOR_BASE}/readme`)).toBe('/');
  });
});

describe('ツリー', () => {
  const files = listFiles([{ id: 'a', title: 'A' }], [{ id: 'b', name: 'B' }]);

  test('フォルダを先に置き、中は README.md から始める', () => {
    const tree = toTree(files);
    expect(tree.map((node) => (node.type === 'folder' ? node.name : node.item.file))).toEqual([
      '_script',
      'works',
      'projects',
      'README.md',
      'CONTACT.md',
      'skills.yml',
      'learning.md',
      'PRIVACY.md',
      'TERMS.md',
      'CHANGELOG.md',
      'compose.yaml',
      'Dockerfile',
      'package.json',
      '.gitignore',
    ]);
    expect(tree[1].type === 'folder' && tree[1].children.map(({ file }) => file)).toEqual([
      'works/README.md',
      'works/a.md',
    ]);
  });

  test('住所は重ならず、遊びのファイルには住所がない', () => {
    const paths = files.map(({ path }) => path).filter((path) => path !== null);
    expect(new Set(paths).size).toBe(paths.length);
    expect(files.filter(({ path }) => path === null).map(({ file }) => file)).toEqual([
      '_script/soreppoi.py',
      '_script/center_div.py',
      '_script/estimate.py',
      '_script/friday_deploy.py',
      '_script/neko.py',
      'CHANGELOG.md',
      'compose.yaml',
      'Dockerfile',
      'package.json',
      '.gitignore',
    ]);
  });
});
