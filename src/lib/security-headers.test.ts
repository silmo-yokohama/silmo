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

  test('外のサイトは Clarity が使う所だけにし、eval は認めない', () => {
    const outside = cspOf(false).match(/https?:[^ ;]*|(?<!\.)\*(?!\.)/g);
    expect(new Set(outside)).toEqual(new Set(['https://*.clarity.ms', 'https://c.bing.com']));
    expect(cspOf(false)).not.toContain('unsafe-eval');
    expect(cspOf(false)).toContain("frame-ancestors 'none'");
  });

  test('eval は、開発のときだけ認める', () => {
    expect(cspOf(true)).toContain("'unsafe-eval'");
  });
});
