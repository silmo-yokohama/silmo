// 仕様: SCR-terminal
import { describe, expect, test } from 'vitest';

import { listFiles } from '../files';
import { candidates, closest, complete, JOKE_BUTTON } from './input';
import type { TerminalData } from './lines';

const works = ['a1', 'a2', 'b1', 'b2', 'b3', 'b4', 'b5'].map((id) => ({
  id,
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
  build: { version: '1', framework: '', branch: '', commit: '', deployedAt: '2026-12-20' },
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
    for (const draft of ['sud', 'git', 'vim', 'cat .n']) {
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

describe('もしかして', () => {
  test('2文字までの打ち間違いを拾い、近いほうを選ぶ', () => {
    expect(closest('hepl', ['help', 'ls'])).toBe('help');
    expect(closest('wokrs', ['works', 'whoami'])).toBe('works');
    expect(closest('xyz', ['ls', 'help'])).toBeUndefined();
  });
});
