// 仕様: OVW-quality
import { expect, test } from 'vitest';

import { getProfile } from '@/data/profile';

import { personJsonLd, toScriptJson } from './person';

test('公開してよい項目だけを出す。生年月日は出さない', async () => {
  const person = personJsonLd(await getProfile(), 'https://example.com');
  expect(Object.keys(person).sort()).toEqual([
    '@context',
    '@type',
    'alternateName',
    'jobTitle',
    'knowsAbout',
    'name',
    'sameAs',
    'url',
  ]);
});

test('中の文では、script のタグを閉じられない', () => {
  const json = toScriptJson({ name: '</script><script>alert(1)</script>' });
  expect(json).not.toContain('<');
  expect(JSON.parse(json)).toEqual({ name: '</script><script>alert(1)</script>' });
});
