// 仕様: OVW-quality
import { describe, expect, test } from 'vitest';

import { COMMON_HEADERS, editorHeaders } from './security-headers';

const cspOf = (development: boolean) =>
  editorHeaders({ development }).find(({ key }) => key === 'Content-Security-Policy')?.value ?? '';

describe('エディタの画面のヘッダー', () => {
  test('OVW-quality に並べたヘッダーが、全部ある', () => {
    const keys = [...COMMON_HEADERS, ...editorHeaders({ development: false })].map(
      ({ key }) => key,
    );
    expect(keys).toEqual(
      expect.arrayContaining([
        'Content-Security-Policy',
        'Strict-Transport-Security',
        'X-Content-Type-Options',
        'Referrer-Policy',
        'Permissions-Policy',
      ]),
    );
  });

  test('外のサイトからは読み込まず、eval も認めない', () => {
    expect(cspOf(false)).not.toMatch(/https?:|\*|unsafe-eval/);
    expect(cspOf(false)).toContain("frame-ancestors 'none'");
  });

  test('eval は、開発のときだけ認める', () => {
    expect(cspOf(true)).toContain("'unsafe-eval'");
  });
});
