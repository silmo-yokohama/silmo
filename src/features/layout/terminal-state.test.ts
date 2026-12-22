// 仕様: SCR-terminal
import { describe, expect, test } from 'vitest';

import { bootSteps } from '@/domain/terminal/boot';

import {
  INITIAL_STATE,
  keepsFollowing,
  terminalReducer,
  type TerminalAction,
} from './terminal-state';

const play = (...actions: TerminalAction[]) => actions.reduce(terminalReducer, INITIAL_STATE);
const inputs = (state: typeof INITIAL_STATE) =>
  state.lines.flatMap(({ line }) => (line.kind === 'input' ? [line.text] : []));

const booted: TerminalAction = {
  type: 'booted',
  greeting: { years: 4, motd: 'ひとこと' },
  now: new Date('2026-12-22T00:00:00'),
};
const open = (file: string, current: string): TerminalAction => ({
  type: 'ran',
  command: `code ${file}`,
  result: { lines: [], open: file },
  current,
});

describe('起動演出', () => {
  test('最後まで流しても、スキップしても、同じ画面から始まる', () => {
    const steps = bootSteps(new Date('2026-12-22T00:00:00')).map(
      (step): TerminalAction => ({ type: 'step', step }),
    );
    const lines = (state: typeof INITIAL_STATE) => state.lines.map(({ line }) => line);
    const full = play(...steps, booted);
    expect(lines(full)).toEqual(lines(play(booted)));
    expect(inputs(full)).toEqual(['docker compose up -d', 'docker compose exec silmo sh']);
    expect(full.typing).toBeNull();
  });

  test('流れている間にファイルを開いたら、済んだあとに行を出す', () => {
    const during = play({ type: 'opened', file: 'skills.yml' });
    expect(during.lines).toEqual([]);
    expect(inputs(terminalReducer(during, booted)).at(-1)).toBe('code skills.yml');
  });
});

describe('ツリーとの連動', () => {
  test('ツリーかタブで開くと、code を打った行が出る', () => {
    expect(inputs(play(booted, { type: 'opened', file: 'skills.yml' })).at(-1)).toBe(
      'code skills.yml',
    );
  });

  test('コマンドで開いたときは、打った行だけが残る', () => {
    const state = play(booted, open('skills.yml', 'README.md'), {
      type: 'opened',
      file: 'skills.yml',
    });
    expect(inputs(state).filter((text) => text === 'code skills.yml')).toHaveLength(1);
  });

  test('もう開いているファイルをコマンドで開いても、次にツリーで開いた行は出る', () => {
    const state = play(booted, open('README.md', 'README.md'), {
      type: 'opened',
      file: 'skills.yml',
    });
    expect(inputs(state).slice(-2)).toEqual(['code README.md', 'code skills.yml']);
  });
});

describe('打ったコマンド', () => {
  test('clear は行を全部消すが、履歴は残す', () => {
    const state = play(booted, {
      type: 'ran',
      command: 'clear',
      result: { lines: [], clear: true },
      current: 'README.md',
    });
    expect(state.lines).toEqual([]);
    expect(state.history).toEqual(['clear']);
  });

  test('同じコマンドを続けて打っても、履歴には1つだけ残す。空の行は残さない', () => {
    const ran = (command: string): TerminalAction => ({
      type: 'ran',
      command,
      result: { lines: [] },
      current: 'README.md',
    });
    expect(play(booted, ran('ls'), ran('ls'), ran(''), ran('help')).history).toEqual([
      'ls',
      'help',
    ]);
  });
});

describe('ジョークスクリプト', () => {
  const started: TerminalAction = {
    type: 'ran',
    command: 'python _script/neko.py',
    result: { lines: [], play: { name: 'neko.py', steps: [] } },
    current: 'README.md',
  };
  const opened: TerminalAction = { type: 'opened', file: 'skills.yml' };

  test('流れている間に開いたファイルの行は、終わったあとに出す', () => {
    const during = play(booted, started, opened);
    expect(inputs(during).at(-1)).toBe('python _script/neko.py');
    const after = terminalReducer(during, { type: 'played', rest: [{ kind: 'text', text: '^C' }] });
    expect(after.lines.slice(-2).map(({ line }) => 'text' in line && line.text)).toEqual([
      '^C',
      'code skills.yml',
    ]);
    expect(after).toMatchObject({ playing: null, played: 'neko.py', held: [] });
  });
});

describe('claude の入力欄', () => {
  const ran = (command: string, place?: 'claude' | 'container'): TerminalAction => ({
    type: 'ran',
    command,
    result: { lines: [], shell: place && { place } },
    current: 'README.md',
  });

  test('入力欄に打った文は、シェルの履歴に混ぜない', () => {
    const state = play(
      booted,
      ran('claude', 'claude'),
      ran('こんにちは'),
      ran('/exit', 'container'),
    );
    expect(state.history).toEqual(['claude']);
    expect(terminalReducer(state, ran('ls')).history).toEqual(['claude', 'ls']);
  });

  test('起動している間にツリーで開いても、入力欄に code の行は出さない', () => {
    const state = play(booted, ran('claude', 'claude'), { type: 'opened', file: 'skills.yml' });
    expect(inputs(state).at(-1)).toBe('claude');
    expect(state.opening).toBeNull();
  });

  test('前に流したスクリプトの名前は、claude の返事が済んでも変えない', () => {
    const script: TerminalAction = {
      type: 'ran',
      command: 'python _script/neko.py',
      result: { lines: [], play: { name: 'neko.py', steps: [] } },
      current: 'README.md',
    };
    const done: TerminalAction = { type: 'played', rest: [] };
    const state = play(booted, script, done, ran('claude', 'claude'), ran('こんにちは'), done);
    expect(state.played).toBe('neko.py');
  });

  test('考え中の言葉は、行が出たら消える。返事が済んでも、スクリプトが終わったとは伝えない', () => {
    const thinking = play(booted, ran('claude', 'claude'), {
      type: 'step',
      step: { after: 0, thinking: 'Pondering…' },
    });
    expect(thinking.thinking).toBe('Pondering…');
    const line = { kind: 'text', text: '● エラー' } as const;
    expect(
      terminalReducer(thinking, { type: 'step', step: { after: 0, line } }).thinking,
    ).toBeNull();
    expect(terminalReducer(thinking, { type: 'played', rest: [] })).toMatchObject({
      thinking: null,
      played: null,
    });
  });
});

describe('一番下に付いていくか', () => {
  const box = (scrollTop: number, clientHeight = 100) => ({
    scrollTop,
    clientHeight,
    scrollHeight: 500,
  });

  test('上に遡ったらやめ、一番下まで戻したら、また付いていく', () => {
    expect(keepsFollowing(true, 400, box(300))).toBe(false);
    expect(keepsFollowing(false, 300, box(350))).toBe(false);
    expect(keepsFollowing(false, 350, box(400))).toBe(true);
  });

  test('パネルが続けて縮んで下とのずれが開いても、付いていくのをやめない', () => {
    expect(keepsFollowing(true, 400, box(420, 40))).toBe(true);
  });
});
