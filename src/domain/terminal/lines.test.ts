// 仕様: SCR-terminal, SCR-play
import { expect, test } from 'vitest';

import { typingSteps } from './lines';

test('1文字ずつ増やして見せ、最後に打った行として残す', () => {
  expect(typingSteps('ls', { place: 'host', wait: 9, interval: 2, enterWait: 5 })).toEqual([
    { after: 9, typing: 'l' },
    { after: 2, typing: 'ls' },
    { after: 5, line: { kind: 'input', place: 'host', text: 'ls' } },
  ]);
});
