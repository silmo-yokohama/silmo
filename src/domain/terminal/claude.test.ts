// 仕様: SCR-play
import { describe, expect, test } from 'vitest';

import { listFiles } from '../files';
import { sessionLimit } from './claude';
import { runCommand } from './commands';
import { candidates, complete } from './input';
import type { Place, TerminalData } from './lines';

const data: TerminalData = {
  files: listFiles([], []),
  works: [],
  projects: [],
  profile: { handle: 'silmo', title: 'エンジニア' },
  years: 7,
  freelanceYears: 5,
  build: { version: '1', framework: '', branch: 'main', commit: '', deployedAt: '2026-12-20' },
  branch: 'main',
};
const run = (input: string, place: Place = 'claude', random = 0.5) =>
  runCommand(input, {
    data,
    shell: { place, up: true },
    history: [],
    now: new Date(2026, 11, 22, 23, 15),
    motd: 'ひとこと',
    random: () => random,
  });
const limit = "You've hit your session limit · resets 5:15am";
const refused = { kind: 'text', text: `● ${limit}`, tone: 'error' };

describe('claude', () => {
  test('打つと、起動画面が出て、入力欄に移る', () => {
    const result = run('claude', 'container');
    expect(result.lines[0]).toEqual({ kind: 'claude' });
    expect(result.shell).toEqual({ place: 'claude' });
    expect(result.play).toBeUndefined();
  });

  test('文を付けて起動すると、その文を送ったことにして弾く', () => {
    const result = run('claude "div を 真ん中に"', 'container');
    expect(result.lines.at(-1)).toEqual({
      kind: 'input',
      place: 'claude',
      text: 'div を 真ん中に',
    });
    expect(result.shell).toEqual({ place: 'claude' });
    expect(result.play?.steps.at(-1)).toMatchObject({ line: refused });
  });

  test.each(['claude --model opus', 'claude --model "opus"', 'claude -c'])(
    '%s は、送る文がないので起動するだけ',
    (input) => {
      const result = run(input, 'container');
      expect(result.shell).toEqual({ place: 'claude' });
      expect(result.play).toBeUndefined();
    },
  );

  test.each([
    ['claude "git add -p の使い方"', 'git add -p の使い方'],
    ['claude --model opus "hi"', 'hi'],
    ['claude --model "opus" hi', 'hi'],
    ['claude --model=opus hi', 'hi'],
    ['claude -c hi', 'hi'],
    ['claude “こんにちは”', 'こんにちは'],
    ['claude ‘don’t do it’', 'don’t do it'],
    ['claude ‘git add -p の使い方’', 'git add -p の使い方'],
    ['claude こんにちは', 'こんにちは'],
  ])('%s は、引用符の中をそのまま送る', (input, text) => {
    expect(run(input, 'container').lines).toContainEqual({ kind: 'input', place: 'claude', text });
  });

  test('コンテナの外では動かない', () => {
    const result = run('claude', 'host');
    expect(result.lines[0]).toMatchObject({ text: 'zsh: command not found: claude' });
    expect(result.shell).toBeUndefined();
  });
});

describe('入力欄', () => {
  test.each(['こんにちは', '/login', '?', 'clear', 'history', 'ls', 'claude'])(
    '%s と打っても、考えたあとに同じエラーで弾かれるだけ',
    (input) => {
      const { lines, play, ...others } = run(input);
      expect(lines).toEqual([]);
      expect(others).toEqual({});
      expect(play?.steps.filter((step) => 'line' in step)).toEqual([
        { after: expect.any(Number), line: refused },
      ]);
    },
  );

  test.each([0, 0.3, 0.7, 0.999])(
    '3〜10秒の間、違う言葉を何個か替えながら考える（乱数 %d）',
    (random) => {
      const steps = run('文', 'claude', random).play?.steps ?? [];
      const time = steps.reduce((sum, { after }) => sum + after, 0);
      expect(time).toBeGreaterThanOrEqual(3000);
      expect(time).toBeLessThanOrEqual(10000);
      const words = steps.flatMap((step) => ('thinking' in step ? [step.thinking] : []));
      expect(words.length).toBeGreaterThan(1);
      expect(new Set(words).size).toBe(words.length);
      expect(words.every((word) => /ing…$/.test(word))).toBe(true);
    },
  );

  test('上限が戻るのは、いつ送っても6時間後', () => {
    const at = (hour: number, minute: number) =>
      sessionLimit(new Date(2026, 11, 22, hour, minute)).split('resets ')[1];
    expect([at(5, 59), at(6, 0), at(18, 5), at(23, 15)]).toEqual([
      '11:59am',
      '12pm',
      '12:05am',
      '5:15am',
    ]);
  });

  test('何も打たずに送ったときは、考えも弾きもしない', () => {
    expect(run('  ')).toEqual({ lines: [] });
  });

  test.each(['/exit', '/quit', 'exit', 'quit', ':q'])('%s で、コンテナのシェルに戻る', (input) => {
    expect(run(input)).toEqual({ lines: [], shell: { place: 'container' } });
  });

  test('候補を押すだけでも、弾かれてから抜けられる', () => {
    const buttons = candidates('', data, { place: 'claude', up: true });
    expect(buttons).toContain('/exit');
    expect(run(buttons[0]).play?.steps.at(-1)).toMatchObject({ line: refused });
  });

  test('シェルのコマンドは、補完しない', () => {
    expect(complete('proj', data, { place: 'claude', up: true })).toBe('proj');
    expect(complete('/e', data, { place: 'claude', up: true })).toBe('/exit');
  });
});

describe('claude -p', () => {
  test.each([
    'claude -p "hoge hoge"',
    'claude --print hoge',
    'claude -p --verbose hoge',
    'claude "hoge" -p',
    'claude -p “hoge”',
  ])('%s は、エラーを1回出して終わる', (input) => {
    expect(run(input, 'container')).toEqual({
      lines: [{ kind: 'text', text: limit, tone: 'error' }],
    });
  });

  test.each(['claude -p', 'claude -p ""', 'claude -p ‘’'])(
    '%s は、文がないことを伝える',
    (input) => {
      expect(run(input, 'container').lines).toEqual([
        {
          kind: 'text',
          text: 'Error: Input must be provided either through stdin or as a prompt argument when using --print',
          tone: 'error',
        },
      ]);
    },
  );
});
