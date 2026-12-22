// 仕様: SCR-contact
import { expect, test } from 'vitest';

import { advance, progressText, type Outcome } from './delivery';

/** 止まるまで進めたときの進み具合 */
function run(outcome: Outcome | null, from = 0): number {
  const next = advance(from, 5, outcome);
  return next === from ? from : run(outcome, next);
}

test('結果が出るまでは100%にせず、送れたら最後まで進める', () => {
  expect(run(null)).toBe(95);
  expect(run('sent', 95)).toBe(100);
  expect(run('trial')).toBe(100);
});

test('失敗したら、そこで止める', () => {
  expect(run('failed', 40)).toBe(40);
  expect(run('unknown', 40)).toBe(40);
});

test.each([
  [0, null, '[----------------]   0% 封筒に入れています'],
  [50, null, '[########--------]  50% 切手を貼っています'],
  [95, null, '[###############-]  95% 返事を待っています'],
  [40, 'failed', '[######----------]  40%'],
  [40, 'unknown', '[######----------]  40%'],
  [100, 'sent', '[################] 100%'],
] as const)('%i%% の行', (percent, outcome, line) => {
  expect(progressText(percent, outcome)).toBe(line);
});
