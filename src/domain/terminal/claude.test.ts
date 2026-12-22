// 仕様: SCR-play
import { describe, expect, test } from 'vitest';

import { listFiles } from '../files';
import { resetTime } from './claude';
import { runCommand } from './commands';
import { candidates, complete } from './input';
import type { OutputLine, Result, Shell, TerminalData } from './lines';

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
const container: Shell = { place: 'container', up: true };
const at = (turn: number): Shell => ({
  place: 'claude',
  up: true,
  session: { turn, resets: '2:00am' },
});
const run = (input: string, shell: Shell, random = 0.5) =>
  runCommand(input, {
    data,
    shell,
    history: [],
    now: new Date(2026, 11, 22, 23, 15),
    motd: 'ひとこと',
    random: () => random,
  });
/** 流し終わったときに出ている行 */
const allLines = ({ lines, play }: Result): OutputLine[] => [
  ...lines,
  ...(play?.steps ?? []).flatMap((step) => ('line' in step ? [step.line] : [])),
];
const limit = {
  kind: 'text',
  text: "● You've hit your session limit · resets 2:00am",
  tone: 'error',
};

describe('claude', () => {
  test('打つと、起動画面と残りの警告が出て、入力欄に移る', () => {
    const result = run('claude', container);
    expect(result.lines[0]).toEqual({ kind: 'claude' });
    expect(result.lines.at(-1)).toMatchObject({
      text: "You've used 99% of your session limit · resets 2:00am",
    });
    expect(result.shell).toEqual(expect.objectContaining({ place: 'claude' }));
    expect(result.play).toBeUndefined();
  });

  test('文を付けて起動すると、その文を1回目に送ったことにする', () => {
    const result = run('claude "ボタンが 動かない"', container);
    expect(result.lines.at(-1)).toEqual({
      kind: 'input',
      place: 'claude',
      text: 'ボタンが 動かない',
    });
    expect(result.shell).toEqual({ place: 'claude', session: at(1).session });
    expect(allLines(result).at(-1)).toMatchObject({
      text: '● 直しました！テストもすべて通っています。',
    });
  });

  test.each([
    ['claude "git add -p の使い方"', 'git add -p の使い方'],
    ['claude --model opus "hi"', 'hi'],
    ['claude “こんにちは”', 'こんにちは'],
    ['claude こんにちは', 'こんにちは'],
  ])('%s は、引用符の中をそのまま送る', (input, text) => {
    expect(run(input, container).lines).toContainEqual({ kind: 'input', place: 'claude', text });
  });

  test('コンテナの外では動かない', () => {
    const result = run('claude', { place: 'host', up: true });
    expect(result.lines[0]).toMatchObject({ text: 'zsh: command not found: claude' });
    expect(result.shell).toBeUndefined();
  });

  test('戻る時刻は、起動した時刻の3時間あとの正時', () => {
    const time = (hour: number) => resetTime(new Date(2026, 11, 22, hour, 59));
    expect([time(8), time(9), time(21), time(23)]).toEqual([
      '11:00am',
      '12:00pm',
      '12:00am',
      '2:00am',
    ]);
  });
});

describe('入力欄', () => {
  test('候補を押していくだけで、直ったと言い続けたあと、あと1行の所で上限に当たる', () => {
    let shell = at(0);
    const shown: OutputLine[] = [];
    for (let i = 0; i < 4; i += 1) {
      const [button, exit] = candidates('', data, shell);
      expect(exit).toBe('/exit');
      const result = run(button, shell);
      shown.push(...allLines(result));
      shell = { ...shell, ...result.shell };
    }
    expect(shown).toEqual([
      { kind: 'text', text: '● 直しました！テストもすべて通っています。' },
      {
        kind: 'text',
        text: '● おっしゃる通りです。原因がわかったので、今度こそ直しました！',
      },
      { kind: 'text', text: '● 本当の原因がわかりました。あと1行直せば終わりです。' },
      limit,
      limit,
    ]);
  });

  test.each(['/login', '?', 'clear', 'history', 'ls', 'claude'])(
    'シェルのコマンドも「/」のコマンドも、文として扱う（%s）',
    (input) => {
      expect(run(input, at(3))).toEqual({ lines: [limit] });
      expect(run(input, at(0)).shell).toEqual({ session: at(1).session });
    },
  );

  test('行を出す前に、いつも考える。乱数がいくつでも言葉が出る', () => {
    for (const random of [0, 0.5, 0.999]) {
      for (const turn of [0, 1, 2]) {
        const steps = run('文', at(turn), random).play?.steps ?? [];
        expect(steps[0]).toEqual({
          after: 0,
          thinking: expect.stringMatching(/^[A-Z][a-z]+ing…$/),
        });
        expect(
          steps.every((step) => !('thinking' in step) || !/undefined/.test(step.thinking)),
        ).toBe(true);
      }
    }
  });

  test('何も打たずに送ったときは、何も起きない', () => {
    expect(run('  ', at(0))).toEqual({ lines: [] });
  });

  test.each(['/exit', '/quit', 'exit', 'quit', ':q'])('%s で、コンテナのシェルに戻る', (input) => {
    expect(run(input, at(0))).toEqual({ lines: [], shell: { place: 'container' } });
    expect(run(input, at(3)).lines).toEqual([
      { kind: 'text', text: '残りの1行は、自分で直します。', tone: 'muted' },
    ]);
  });

  test('シェルのコマンドは、補完しない', () => {
    expect(complete('proj', data, at(0))).toBe('proj');
    expect(complete('/e', data, at(0))).toBe('/exit');
  });
});

describe('claude -p', () => {
  test.each([
    'claude -p "hoge hoge"',
    'claude --print hoge',
    'claude "hoge" -p',
    'claude -p “hoge”',
  ])('%s は、上限のエラーを1回出して終わる', (input) => {
    expect(run(input, container)).toEqual({
      lines: [{ ...limit, text: "You've hit your session limit · resets 2:00am" }],
    });
  });

  test.each(['claude -p', 'claude -p ""'])('%s は、文がないことを伝える', (input) => {
    expect(run(input, container).lines).toEqual([
      {
        kind: 'text',
        text: 'Error: Input must be provided either through stdin or as a prompt argument when using --print',
        tone: 'error',
      },
    ]);
  });
});
