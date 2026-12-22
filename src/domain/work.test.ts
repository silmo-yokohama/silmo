// 仕様: SCR-works, SCR-skills
import { expect, test } from 'vitest';

import { countableWorks, sortWorks, type Work } from './work';

const work = (id: string, start: string, end?: string, origin: Work['origin'] = 'full') =>
  ({ id, origin, period: { start, end }, title: id, role: '', stack: { backend: [id] } }) as Work;
const ids = (works: { id: string }[]) => works.map(({ id }) => id);

test('業務経歴は、始まりの新しい順に並べる', () => {
  const works = [work('a', '2020-01', '2020-02'), work('b', '2024-01'), work('c', '2022-01')];
  expect(ids(sortWorks(works, '2026-12'))).toEqual(['b', 'c', 'a']);
});

test('始まりが同じなら、進行中か、終わりの遅いほうを先にする', () => {
  const works = [
    work('a', '2020-01', '2020-02'),
    work('b', '2020-01'),
    work('c', '2020-01', '2021-01'),
  ];
  expect(ids(sortWorks(works, '2026-12'))).toEqual(['b', 'c', 'a']);
});

test('架空の見本は最後に置き、本物があれば年数に数えない', () => {
  const works = sortWorks(
    [work('sample', '2026-01', undefined, 'sample'), work('a', '2020-01')],
    '2026-12',
  );
  expect(ids(works)).toEqual(['a', 'sample']);
  expect(countableWorks(works).map(({ skills }) => skills)).toEqual([['a']]);
  expect(countableWorks([works[1]])).toHaveLength(1);
});
