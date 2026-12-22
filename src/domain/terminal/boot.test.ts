// 仕様: SCR-terminal
import { expect, test } from 'vitest';

import { bootedLines } from './boot';

test('起動のあとは、ロゴ、ひとこと、使い方の順に出す', () => {
  expect(bootedLines('ひとこと').slice(-3)).toEqual([
    { kind: 'logo' },
    { kind: 'text', text: 'ひとこと', tone: 'ok' },
    { kind: 'text', text: expect.stringContaining('help'), tone: 'muted' },
  ]);
});
