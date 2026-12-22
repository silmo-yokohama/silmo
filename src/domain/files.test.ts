// 仕様: SCR-common
import { describe, expect, test } from 'vitest';

import {
  countProblems,
  displayName,
  EDITOR_BASE,
  fromPathname,
  languageOf,
  listFiles,
  toHref,
  toPath,
  toTree,
  type Problem,
} from './files';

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

  test('フォルダを先に置き、名前順に並べる。README.md だけは一番上に置く', () => {
    const tree = toTree(files);
    expect(tree.map((node) => (node.type === 'folder' ? node.name : node.item.file))).toEqual([
      '_script',
      'projects',
      'works',
      'README.md',
      '.gitignore',
      'compose.yaml',
      'CONTACT.md',
      'Dockerfile',
      'learning.md',
      'package.json',
      'PRIVACY.md',
      'skills.yml',
      'TERMS.md',
    ]);
  });

  test('フォルダの中と、あとから増えたファイルも名前順に並べる', () => {
    const added = ['works/item10.md', 'works/Item2.md', 'works/a.md'].map((file) => ({
      file,
      path: null,
    }));
    const works = toTree([...added, { file: 'works/README.md', path: null }])[0];
    expect(works.type === 'folder' && works.children.map(({ file }) => file)).toEqual([
      'works/README.md',
      'works/a.md',
      'works/Item2.md',
      'works/item10.md',
    ]);
  });

  test('設定は、呼び名で出す。ほかはファイルの名前で出す', () => {
    const settings = files.filter(({ hidden }) => hidden);
    expect(settings.map((item) => [item.file, displayName(item)])).toEqual([
      ['settings.json', '設定'],
    ]);
    expect(displayName({ file: 'works/a.md', path: '/works/a', label: 'A' })).toBe('a.md');
  });

  test('住所は重ならず、遊びのファイルと設定には住所がない', () => {
    const paths = files.map(({ path }) => path).filter((path) => path !== null);
    expect(new Set(paths).size).toBe(paths.length);
    expect(files.filter(({ path }) => path === null).map(({ file }) => file)).toEqual([
      '_script/soreppoi.py',
      '_script/neko.py',
      'compose.yaml',
      'Dockerfile',
      'package.json',
      '.gitignore',
      'settings.json',
    ]);
  });
});

test.each([
  ['works/a.md', 'markdown'],
  ['skills.yml', 'yaml'],
  ['compose.yaml', 'yaml'],
  ['_script/neko.py', 'python'],
  ['undefined.ts', 'typescript'],
  ['Dockerfile', 'docker'],
  ['package.json', 'json'],
  ['.gitignore', 'text'],
])('%s の色分けは %s', (file, language) => {
  expect(languageOf(file)).toBe(language);
});

test('エラーと警告を、ファイルをまたいで別々に数える', () => {
  const problem = (level: Problem['level']): Problem => ({
    level,
    line: 1,
    text: 'a',
    message: '',
    rule: '',
  });
  const item = { path: null, file: 'a.ts' };
  expect(countProblems([])).toEqual({ errors: 0, warnings: 0 });
  expect(countProblems([item, { ...item, problems: [problem('error')] }])).toEqual({
    errors: 1,
    warnings: 0,
  });
  expect(
    countProblems([
      { ...item, problems: [problem('error'), problem('warning')] },
      { ...item, problems: [problem('error')] },
    ]),
  ).toEqual({ errors: 2, warnings: 1 });
});
