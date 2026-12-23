// 仕様: OVW-quality
import { describe, expect, test } from 'vitest';

import { securityHeaders } from './security-headers';

const cspOf = (development: boolean) =>
  securityHeaders({ development }).find(({ key }) => key === 'Content-Security-Policy')?.value ?? '';

describe('全部のページのヘッダー', () => {
  test('OVW-quality に並べたヘッダーが、全部ある', () => {
    const keys = securityHeaders({ development: false }).map(({ key }) => key);
    expect(keys).toEqual(
      expect.arrayContaining([
        'Content-Security-Policy',
        'Strict-Transport-Security',
        'X-Content-Type-Options',
        'Referrer-Policy',
        'Permissions-Policy',
        'X-Frame-Options',
        'Cross-Origin-Opener-Policy',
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
