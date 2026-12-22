// 仕様: SCR-common
import { expect, test } from 'vitest';

import { field, flowList, scalar } from './yaml';

test('文字は、別の意味に読まれるときだけ引用符で囲む', () => {
  expect(scalar('フロントエンド')).toBe('フロントエンド');
  expect(scalar('https://example.com/a')).toBe('https://example.com/a');
  expect(scalar('C#')).toBe('C#');
  expect(scalar('')).toBe('""');
  expect(scalar('true')).toBe('"true"');
  expect(scalar('2024')).toBe('"2024"');
  expect(scalar('- 始まり')).toBe('"- 始まり"');
  expect(scalar('題: 中身')).toBe('"題: 中身"');
  expect(scalar(8)).toBe('8');
});

test('リストの中のカンマは引用符で守り、空のリストと空の項目は行ごと出さない', () => {
  expect(flowList(['Go', 'a, b'])).toBe('[Go, "a, b"]');
  expect(field('stack', [])).toEqual([]);
  expect(field('client', undefined)).toEqual([]);
  expect(field('stack', ['Go'])).toEqual(['stack: [Go]']);
});
