// 仕様: 全体
import { expect, test } from 'vitest';

import { parseInline, parseMarkdown } from './parse';

test('見出し、段落、箇条書き、引用を読み分ける', () => {
  expect(parseMarkdown('# 題\n\n文\n\n- 1\n- 2\n\n> ひとこと\n').map(({ type }) => type)).toEqual([
    'heading',
    'paragraph',
    'list',
    'quote',
  ]);
});

test('空行のあとの箇条書きは、別のリストになる', () => {
  expect(parseMarkdown('- 1\n\n- 2')).toHaveLength(2);
});

test('太字、コード、リンクを読み、ほかの文字はそのまま残す', () => {
  expect(parseInline('前 **強** と `code` と [名前](works/a.md) 後')).toEqual([
    { type: 'text', text: '前 ' },
    { type: 'strong', text: '強' },
    { type: 'text', text: ' と ' },
    { type: 'code', text: 'code' },
    { type: 'text', text: ' と ' },
    { type: 'link', text: '名前', href: 'works/a.md' },
    { type: 'text', text: ' 後' },
  ]);
});

test('HTML は、ただの文字として扱う', () => {
  expect(parseInline('<script>alert(1)</script>')).toEqual([
    { type: 'text', text: '<script>alert(1)</script>' },
  ]);
});
