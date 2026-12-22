// 仕様: OVW-quality
import { expect, test } from 'vitest';

import { GET } from './route.editor';

test('知らせ先と、1年より短い期限を書く（RFC 9116）', async () => {
  const text = await GET().text();
  expect(text).toContain('Contact: https://silmo.jp/contact\n');
  const days = (Date.parse(/^Expires: (.+)$/m.exec(text)?.[1] ?? '') - Date.now()) / 86_400_000;
  expect(days).toBeGreaterThan(0);
  expect(days).toBeLessThan(365);
});
