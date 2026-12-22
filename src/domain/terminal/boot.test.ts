// 仕様: SCR-terminal
import { expect, test } from 'vitest';

import { bootedLines, bootSteps } from './boot';

const now = new Date('2026-12-22T09:00:00');
const lines = bootedLines({ years: 4, motd: 'ひとこと' }, now);

test('起動のあとは、ロゴ、自己紹介、ひとこと、使い方の順に出す', () => {
  expect(lines.slice(-4)).toEqual([
    { kind: 'logo' },
    { kind: 'text', text: expect.stringContaining('4年') },
    { kind: 'text', text: 'ひとこと', tone: 'ok' },
    { kind: 'text', text: expect.stringContaining('help'), tone: 'muted' },
  ]);
});

test('演出で出した行は、済んだあとの画面の頭と同じ', () => {
  expect(lines[0]).toMatchObject({ text: 'Last login: Tue Dec 22 on ttys001' });
  const shown = bootSteps(now).flatMap((step) => ('line' in step ? [step.line] : []));
  expect(lines.slice(0, shown.length)).toEqual(shown);
});
