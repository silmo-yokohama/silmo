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

test('スキルは、段階の高い順に5つまで伝える', async () => {
  const skills = [1, 5, 3, 2, 4, 5].map((level, i) => ({ name: `${i}`, category: 'a', level }));
  const person = personJsonLd({ ...(await getProfile()), skills }, 'https://example.com');
  expect(person.knowsAbout).toEqual(['1', '5', '4', '2', '3']);
});

test('中の文では、script のタグを閉じられない', () => {
  const json = toScriptJson({ name: '</script><script>alert(1)</script>' });
  expect(json).not.toContain('<');
  expect(JSON.parse(json)).toEqual({ name: '</script><script>alert(1)</script>' });
});
