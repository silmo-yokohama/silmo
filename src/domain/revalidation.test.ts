// 仕様: API-revalidate
import { expect, test } from 'vitest';

import { readChangedApis } from './revalidation';

test('画面に出しているデータだけを、作り直すものとして返す', () => {
  expect(readChangedApis('{"api":"careers","type":"edit"}')).toEqual(['careers']);
  expect(readChangedApis('{"api":"contacts"}')).toEqual([]);
});

test.each(['', 'api=careers', 'null', '{}', '{"api":""}', '{"api":["careers"]}'])(
  '読めない本文「%s」は null にする',
  (body) => expect(readChangedApis(body)).toBeNull(),
);
