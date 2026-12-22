// 仕様: SCR-terminal
import { describe, expect, test } from 'vitest';

import { listFiles } from '../files';
import { candidates, closest, complete, interrupt, JOKE_BUTTON, recall } from './input';
import type { TerminalData } from './lines';

const works = ['a1', 'a2', 'b1', 'b2', 'b3', 'b4', 'b5'].map((id) => ({
  id,
  origin: 'full' as const,
  title: id,
  role: '開発',
  period: { start: '2024-04' } as const,
}));

const data: TerminalData = {
  files: listFiles(works, []),
  works,
  projects: [],
  profile: { handle: 'silmo', title: 'エンジニア' },
  years: 4,
  freelanceYears: 3,
  build: { version: '1', framework: '', branch: 'main', commit: '', deployedAt: '2026-12-20' },
  branch: 'main',
};
const inside = { place: 'container', up: true } as const;

describe('候補', () => {
  test('何も打っていなければ、よく使うコマンドと ??? を出す', () => {
    expect(candidates('', data, inside)).toEqual(expect.arrayContaining(['help', JOKE_BUTTON]));
  });

  test('打ち始めたら、前方一致で最大6個。打ち終わったものは出さない', () => {
    expect(candidates('w', data, inside).slice(0, 2)).toEqual(['whoami', 'works']);
    expect(candidates('works', data, inside)).toEqual(
      ['a1', 'a2', 'b1', 'b2', 'b3', 'b4'].map((id) => `works ${id}`),
    );
    expect(candidates('zzz', data, inside)).toEqual([]);
  });

  test('ジョークのコマンドは、候補にも補完にも出さない', () => {
    for (const draft of ['sud', 'git s', 'vim', 'cat .n']) {
      expect(candidates(draft, data, inside)).toEqual([]);
      expect(complete(draft, data, inside)).toBe(draft);
    }
  });

  test('外のシェルでは、コンテナの状態に合うものを出す', () => {
    expect(candidates('', data, { place: 'host', up: true })[0]).toMatch(/exec/);
    expect(candidates('', data, { place: 'host', up: false })[0]).toMatch(/up -d/);
  });
});

describe('Tab の補完', () => {
  test('1つに決まれば最後まで、いくつかあれば同じ所まで進める', () => {
    expect(complete('proj', data, inside)).toBe('projects');
    expect(complete('works a', data, inside)).toBe('works a');
    expect(complete('code works/b', data, inside)).toBe('code works/b');
    expect(complete('code wo', data, inside)).toBe('code works/');
    expect(complete('code READ', data, inside)).toBe('code README.md');
    expect(complete('code read', data, inside)).toBe('code README.md');
  });
});

describe('↑↓ の履歴', () => {
  const history = ['ls', 'works'];

  test('↑ で新しい順に遡り、一番古い所で止まる', () => {
    const first = recall(history, null, 'cat', -1);
    expect(first).toEqual({ recalled: { index: 1, draft: 'cat' }, text: 'works' });
    const second = recall(history, first!.recalled, first!.text, -1);
    expect(second?.text).toBe('ls');
    expect(recall(history, second!.recalled, second!.text, -1)).toBeNull();
  });

  test('↓ で戻りきると、打ちかけの文字に戻る。履歴を見ていないときの ↓ は何もしない', () => {
    expect(recall(history, { index: 1, draft: 'cat' }, 'works', 1)).toEqual({
      recalled: null,
      text: 'cat',
    });
    expect(recall(history, null, 'cat', 1)).toBeNull();
    expect(recall([], null, 'cat', -1)).toBeNull();
  });
});

describe('Ctrl+C', () => {
  const idle = {
    playing: false,
    busy: false,
    place: 'claude',
    draft: '',
    elsewhere: false,
    hidden: false,
    repeated: false,
    composing: false,
    selected: false,
    field: { start: 0, end: 0 },
  } as const;

  test('流れている間は止めるだけで、claude は終わらせない', () => {
    expect(interrupt({ ...idle, playing: true, busy: true })).toBe('stop');
    expect(interrupt({ ...idle, playing: true, busy: true, place: 'container' })).toBe('stop');
  });

  test('claude の入力欄では、打ちかけの文を消し、なければ終わらせる', () => {
    expect(interrupt({ ...idle, draft: '書きかけ' })).toBe('erase');
    expect(interrupt(idle)).toBe('exit');
    expect(interrupt({ ...idle, busy: true })).toBeNull();
  });

  test('ほかの入力欄に打っている間、隠している間、押しっぱなしのときは、止めるだけで、消しも終わらせもしない', () => {
    for (const other of [{ elsewhere: true }, { hidden: true }, { repeated: true }]) {
      expect(interrupt({ ...idle, ...other })).toBeNull();
      expect(interrupt({ ...idle, ...other, draft: '書きかけ' })).toBeNull();
      expect(interrupt({ ...idle, ...other, playing: true })).toBe('stop');
    }
  });

  test.each([
    ['変換中', { composing: true }],
    ['画面の文字を選んでいる', { selected: true }],
    ['欄の文字を選んでいる', { field: { start: 0, end: 3 } }],
    ['選んでいるか分からない欄にいる', { field: { start: null, end: null } }],
  ])('%sときは、止めも消しもしない', (_, other) => {
    expect(interrupt({ ...idle, ...other, draft: '書きかけ' })).toBeNull();
    expect(interrupt({ ...idle, ...other, playing: true })).toBeNull();
  });

  test('欄の外で押しても、止められる', () => {
    expect(interrupt({ ...idle, field: null, playing: true })).toBe('stop');
  });

  test('シェルで何も流れていなければ、何もしない', () => {
    expect(interrupt({ ...idle, place: 'container', draft: 'ls' })).toBeNull();
  });
});

describe('もしかして', () => {
  test('2文字までの打ち間違いを拾い、近いほうを選ぶ', () => {
    expect(closest('hepl', ['help', 'ls'])).toBe('help');
    expect(closest('wokrs', ['works', 'whoami'])).toBe('works');
    expect(closest('xyz', ['ls', 'help'])).toBeUndefined();
  });
});
