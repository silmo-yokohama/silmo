// 仕様: SCR-play
import { describe, expect, test } from 'vitest';

import { careerGraph, commitHash } from './career-graph';
import type { Period } from './year-month';

const work = (id: string, start: string, end?: string) => ({
  id,
  period: { start, end } as Period,
});
/** 1段を短い文字にする。例: `a@1` は1列目のコミット、`+1` はマージ、`-1` はブランチを切った所 */
const outline = (works: ReturnType<typeof work>[]) =>
  careerGraph(works).map((row) => {
    if (row.kind === 'commit') return `${row.work.id}@${row.lane}`;
    return row.kind === 'root' ? row.since : `${row.direction === 'merge' ? '+' : '-'}${row.lane}`;
  });

describe('業務経歴のコミットログ', () => {
  test('重ならない案件は、1つずつブランチを切ってマージする。進行中の案件はマージしない', () => {
    const works = [work('b', '2024-04'), work('a', '2023-01', '2024-03')];
    expect(outline(works)).toEqual(['b@1', '-1', '+1', 'a@1', '-1', '2023-01']);
    const heads = careerGraph(works).map((row) => row.kind === 'commit' && row.head);
    expect(heads.filter(Boolean)).toHaveLength(1);
  });

  test('長い案件の間に始まって終わった案件は、外側の列に並べる', () => {
    const works = [
      work('c', '2023-07', '2023-10'),
      work('b', '2023-04', '2023-06'),
      work('a', '2020-01', '2023-10'),
    ];
    expect(outline(works)).toEqual([
      '+1',
      '+2',
      'c@2',
      '-2',
      '+2',
      'b@2',
      '-2',
      'a@1',
      '-1',
      '2020-01',
    ]);
    const row = careerGraph(works).find((item) => item.kind === 'commit' && item.work.id === 'b');
    expect(row?.lines.map(({ lane }) => lane)).toEqual([0, 1, 2]);
  });

  test('業務経歴がなければ、何も描かない', () => {
    expect(careerGraph([])).toEqual([]);
  });
});

test('コミットに見せる番号は7桁で、中身が違えば変わる', () => {
  expect(commitHash('a')).toMatch(/^[0-9a-f]{7}$/);
  expect(commitHash('a')).not.toBe(commitHash('b'));
});
