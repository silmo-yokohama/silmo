// 仕様: SCR-play
import { describe, expect, test } from 'vitest';

import { listFiles } from '../files';
import { runCommand } from './commands';
import { JOKE_COMMANDS } from './jokes';
import type { Place, TerminalData } from './lines';

const data: TerminalData = {
  files: listFiles([], []),
  works: [],
  projects: [],
  profile: { handle: 'silmo', title: 'エンジニア' },
  years: 7,
  freelanceYears: 5,
  build: {
    version: '1',
    framework: 'Next.js',
    branch: 'main',
    commit: '',
    deployedAt: '2026-12-20',
  },
  changelog: [{ date: '2026-12-22', kind: 'feat', summary: '画面を足す', file: 'README.md' }],
  branch: 'main',
};
const run = (input: string, place: Place = 'container') =>
  runCommand(input, {
    data,
    shell: { place, up: true },
    history: [],
    now: new Date('2026-12-22T00:00:00.000Z'),
    motd: 'ひとこと',
    random: () => 0.5,
  });

describe('普段打つコマンドへの返し', () => {
  test.each([
    ...JOKE_COMMANDS,
    ':q',
    'git log',
    'git checkout nothing',
    'python',
    'npm run dev',
    'kill 1',
    'man silmo',
    'date',
    'pwd',
    'git pull',
    'fortune',
  ])('%s に返事がある。ファイルは開かないので、住所も変わらない', (input) => {
    const result = run(input);
    expect(result.lines.length).toBeGreaterThan(0);
    // 知らないコマンドのときの案内ではない
    expect(result.lines).not.toContainEqual(expect.objectContaining({ label: 'help' }));
    expect(result.open).toBeUndefined();
  });

  test('経験の年数は、業務経歴から数えたものを使う', () => {
    for (const input of ['date', 'npm install', 'rm -rf /']) {
      expect(JSON.stringify(run(input).lines)).toContain('7');
    }
  });

  test('git status の年数は、会社を出てからの年数', () => {
    expect(JSON.stringify(run('git status').lines)).toContain("'origin/kaisha' by 5 years");
  });

  test('fortune は、ひとことを出す', () => {
    expect(run('fortune').lines).toEqual([{ kind: 'text', text: 'ひとこと', tone: 'ok' }]);
  });

  test('silmo と打つと、コンテナの中か外かに合わせて返す', () => {
    expect(JSON.stringify(run('silmo').lines)).toContain('このコンテナそのもの');
    expect(JSON.stringify(run('silmo', 'host').lines)).toContain('コンテナの中にいます');
  });

  test('隠しコマンド sudo hire silmo は、お問い合わせを開く', () => {
    expect(run('sudo hire silmo').open).toBe('CONTACT.md');
  });
});
