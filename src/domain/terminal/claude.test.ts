// 仕様: SCR-play
import { describe, expect, test } from 'vitest';

import { listFiles } from '../files';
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
const run = (input: string, place: Place = 'claude') =>
  runCommand(input, {
    data,
    shell: { place, up: true },
    history: [],
    now: new Date('2026-12-22T00:00:00.000Z'),
    motd: 'ひとこと',
    random: () => 0.5,
  });
const refusal = expect.stringMatching(/^(● )?Claude Code can't use your Claude subscription, /);

describe('claude', () => {
  test('打つと、起動画面が出て、入力欄に移る', () => {
    const result = run('claude', 'container');
    expect(result.lines[0]).toEqual({ kind: 'claude' });
    expect(result.shell).toEqual({ place: 'claude' });
    expect(JSON.stringify(result.lines)).not.toContain('subscription');
  });

  test('文を付けて起動すると、その文を送ったことにして弾く', () => {
    const result = run('claude "div を 真ん中に"', 'container');
    expect(result.lines.slice(-2)).toEqual([
      { kind: 'input', place: 'claude', text: 'div を 真ん中に' },
      { kind: 'text', text: refusal, tone: 'error' },
    ]);
    expect(result.shell).toEqual({ place: 'claude' });
  });

  test('コンテナの外では動かない', () => {
    const result = run('claude', 'host');
    expect(result.lines[0]).toMatchObject({ text: 'zsh: command not found: claude' });
    expect(result.shell).toBeUndefined();
  });
});

describe('入力欄', () => {
  test.each(['こんにちは', '/login', '/help', '?', 'clear', 'history', 'ls', 'works', 'claude'])(
    '%s と打っても、同じエラーで弾かれるだけ',
    (input) => {
      expect(run(input)).toEqual({ lines: [{ kind: 'text', text: refusal, tone: 'error' }] });
    },
  );

  test('何も打たずに送ったときは、何も起きない', () => {
    expect(run('  ')).toEqual({ lines: [] });
  });

  test.each(['/exit', '/quit', 'exit', 'quit', ':q'])('%s で、コンテナのシェルに戻る', (input) => {
    expect(run(input).shell).toEqual({ place: 'container' });
  });

  test('候補を押すだけでも、弾かれてから抜けられる', () => {
    const buttons = candidates('', data, { place: 'claude', up: true });
    expect(buttons).toContain('/exit');
    expect(run(buttons[0]).lines).toEqual([{ kind: 'text', text: refusal, tone: 'error' }]);
  });

  test('シェルのコマンドは、補完しない', () => {
    expect(complete('proj', data, { place: 'claude', up: true })).toBe('proj');
    expect(complete('/e', data, { place: 'claude', up: true })).toBe('/exit');
  });
});

describe('claude -p', () => {
  test.each(['claude -p "hoge hoge"', 'claude --print hoge', 'claude "hoge" -p'])(
    '%s は、エラーを1回出して終わる',
    (input) => {
      expect(run(input, 'container')).toEqual({
        lines: [{ kind: 'text', text: refusal, tone: 'error' }],
      });
    },
  );

  test.each(['claude -p', 'claude -p ""'])('%s は、文がないことを伝える', (input) => {
    expect(run(input, 'container').lines).toEqual([
      { kind: 'text', text: expect.stringContaining('Input must be provided'), tone: 'error' },
    ]);
  });
});
