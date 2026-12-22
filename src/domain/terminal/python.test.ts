// 仕様: SCR-play
import { expect, test } from 'vitest';

import { listFiles } from '../files';
import { runCommand } from './commands';

const run = (input: string) =>
  runCommand(input, {
    data: {
      files: listFiles([], []),
      works: [],
      projects: [],
      profile: { handle: 'silmo', title: 'エンジニア' },
      years: 7,
      freelanceYears: 5,
      build: { version: '1', framework: '', branch: 'main', commit: '', deployedAt: '2026-12-20' },
      branch: 'main',
    },
    shell: { place: 'container', up: true },
    history: [],
    now: new Date('2026-12-22T00:00:00.000Z'),
    motd: 'ひとこと',
    random: () => 0.5,
  });
const commands = (input: string) =>
  run(input).lines.flatMap((line) => (line.kind === 'row' ? [line.command] : []));

test('フォルダを抜かして打つと「もしかして」で出す', () => {
  for (const input of ['python soreppoi.py', './soreppoi.py', 'soreppoi.py']) {
    expect(run(input).play).toBeUndefined();
    expect(commands(input)).toEqual(['python _script/soreppoi.py']);
  }
  expect(commands('python nothing.py')).toEqual(['ls _script']);
});
