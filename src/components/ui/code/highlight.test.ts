// 仕様: 全体
import { expect, test } from 'vitest';

import { highlight, splitAt, type CodeLanguage } from './highlight';

const MARKDOWN =
  '---\nid: a-b\nperiod: { start: 2024-04, end: 2025-03 }\nstack:\n  frontend: [Next.js, "a, b"]\nrepo: https://example.com/a\n---\n\n# 題\n- problem: 遅い\n- [名前](a.md) `x` **y**\n> 引用\n';
const YAML = '# メモ\nfrontend:\n  - name: C#\n    level: 5\n';
const PYTHON = '# メモ\nfrom a import b\nx = "# 文字"  # あと\nif x == 4.5:\n    print(f"{x}")\n';
const DOCKER = '# メモ\nFROM a:1 AS b\nRUN x && \\\\\n    y\n';
const TYPESCRIPT = "const a: string = '// 文字'; // あと\nlet b = `x`;\n";
const JSON_TEXT = '{\n  "name": "silmo",\n  "n": -1.5,\n  "ok": true\n}\n';

test.each<[CodeLanguage, string]>([
  ['markdown', MARKDOWN],
  ['yaml', YAML],
  ['json', JSON_TEXT],
  ['text', '# a\nnode_modules\n'],
  ['python', PYTHON],
  ['docker', DOCKER],
  ['typescript', TYPESCRIPT],
])('%s を色分けしても、文字は1つも変わらない', (language, source) => {
  const text = highlight(source, language)
    .map((line) => line.map((token) => token.text).join(''))
    .join('\n');
  expect(`${text}\n`).toBe(source);
});

const kinds = (source: string, language: CodeLanguage, line: number) =>
  highlight(source, language)[line].filter(({ kind }) => kind !== 'text');

test('項目の名前、文字、数字、コメント、見出しを見分ける', () => {
  expect(kinds(YAML, 'yaml', 0)).toEqual([{ kind: 'comment', text: '# メモ' }]);
  expect(kinds(YAML, 'yaml', 2)).toEqual([
    { kind: 'key', text: 'name' },
    { kind: 'string', text: 'C#' },
  ]);
  expect(kinds(YAML, 'yaml', 3)).toEqual([
    { kind: 'key', text: 'level' },
    { kind: 'number', text: '5' },
  ]);
  expect(kinds(MARKDOWN, 'markdown', 5)).toEqual([
    { kind: 'key', text: 'repo' },
    { kind: 'string', text: 'https://example.com/a' },
  ]);
  expect(kinds(MARKDOWN, 'markdown', 8)).toEqual([{ kind: 'heading', text: '# 題' }]);
  expect(kinds(PYTHON, 'python', 2)).toEqual([
    { kind: 'string', text: '"# 文字"' },
    { kind: 'comment', text: '# あと' },
  ]);
  expect(kinds(TYPESCRIPT, 'typescript', 0)).toEqual([
    { kind: 'key', text: 'const' },
    { kind: 'key', text: 'string' },
    { kind: 'string', text: "'// 文字'" },
    { kind: 'comment', text: '// あと' },
  ]);
  expect(kinds(DOCKER, 'docker', 1)).toEqual([{ kind: 'key', text: 'FROM' }]);
});

test('波線の所を切り分けても、色と文字は変わらない', () => {
  const tokens = highlight(TYPESCRIPT, 'typescript')[0];
  const parts = splitAt(tokens, 'st a: str');
  expect(parts.filter(({ marked }) => marked)).toEqual([
    { kind: 'key', text: 'st', marked: true },
    { kind: 'text', text: ' a: ', marked: true },
    { kind: 'key', text: 'str', marked: true },
  ]);
  expect(parts.map(({ text }) => text).join('')).toBe(tokens.map(({ text }) => text).join(''));
  expect(splitAt(tokens, 'ない').some(({ marked }) => marked)).toBe(false);
});
