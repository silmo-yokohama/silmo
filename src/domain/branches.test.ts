// 仕様: SCR-play
import { expect, test } from 'vitest';

import { BUGFIX_BRANCHES } from './branches';
import { listFiles } from './files';

test('ファイルの名前は、ほかのファイルと重ならない', () => {
  const names = [
    ...listFiles([], []).map(({ file }) => file),
    ...BUGFIX_BRANCHES.flatMap((item) => item.files.map(({ file }) => file)),
  ];
  expect(new Set(names).size).toBe(names.length);
});

test('問題は、その行にある文を指し、1行に1つまでにする', () => {
  for (const { file, source, problems } of BUGFIX_BRANCHES.flatMap((item) => item.files)) {
    const lines = source.split('\n');
    for (const { line, text } of problems) expect(lines[line - 1], file).toContain(text);
    expect(new Set(problems.map(({ line }) => line)).size, file).toBe(problems.length);
  }
});
